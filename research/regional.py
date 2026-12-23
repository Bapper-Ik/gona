"""Build the Nigerian reference tables from the NAERLS PDF and FEWS weekly XLSX."""
import hashlib
import json
import subprocess
import sys
from collections import defaultdict
from pathlib import Path
from statistics import mean

from python_calamine import CalamineWorkbook

ROOT = Path(__file__).resolve().parents[1]


def verified(path, digest):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != digest:
        raise ValueError(f"Review revised source before regenerating: {path}")
    return path


def yields(pdf):
    text = subprocess.check_output(['pdftotext', '-layout', pdf, '-']).decode()
    states = defaultdict(dict)
    for number, crop, count in [(1,'rice',37),(2,'maize',37),(5,'cowpea',37),(7,'soya',20)]:
        table = text.split(f'Table 12.{number}: Land Area and Production Estimates for ')[1]
        rows = table.split('National ')[0].split('\n')
        for line in rows:
            fields = line.split()
            if len(fields) < 7 or fields[0] == 'State':
                continue
            state = ' '.join(fields[:-6]).replace('C/Rivers','Cross River')
            _, area, _, tonnes, _, rate = [float(s.replace(',','')) for s in fields[-6:]]
            if abs(rate - tonnes/area) > .006 or crop in states[state]:
                raise ValueError(line)
            states[state][crop] = round(1000*rate)
        assert sum(crop in row for row in states.values()) == count
    assert len(states) == 37
    return states


def replays(xlsx):
    data = CalamineWorkbook.from_path(xlsx).get_sheet_by_name('data').iter_rows()
    headers = next(data)
    prices = defaultdict(lambda: defaultdict(dict))
    products = ('Maize Grain (White)', 'Cowpeas (White)')
    for record in data:
        r = dict(zip(headers, record))
        if (r['product'] not in products or r['price_type'] != 'Wholesale'
                or r['unit'] != '100_kg' or r['currency'] != 'NGN'
                or r['product_source'] != 'Local' or not r['value'] or float(r['value']) <= 0):
            continue
        date = r['period_date']
        year, month = int(date[:4]), int(date[5:7])
        if not (2015 <= year <= 2023 and month in (6,10)) or r['market'] == 'Giwa':
            continue
        series = prices[r['market']][year, r['product'], month]
        if date in series and series[date] != float(r['value']):
            raise ValueError(f"Conflicting price at {r['market']} on {date}")
        series[date] = float(r['value'])
    results = {}
    for market, series in prices.items():
        pairs = {}
        for year in range(2015,2024):
            if all(len(series[year,c,m]) >= 3 for c in products for m in (6,10)):
                pairs[year] = [round(mean(series[year,c,10].values()) /
                                     mean(series[year,c,6].values()),8) for c in products]
        if pairs:
            results[market] = pairs
    return results


if __name__ == '__main__':
    pdf = verified(sys.argv[1], 'ffee456f1ba925df906823049f689cd8fd051d002c561c04c4ed6a16a693d65d')
    xlsx = verified(sys.argv[2], 'f407e4f5c649e5683679fd4bb4071525cffd19baa4b66b825df9464225c92fbf')
    references = {'kgPerHa': yields(pdf), 'replays': replays(xlsx)}
    (ROOT/'src'/'regional.json').write_text(json.dumps(references, sort_keys=True, indent=2)+'\n')
