"""Reproduce Gona's Giwa study with Python 3.10+ (standard library only)."""
import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean, median
from urllib.request import urlopen

DATA = Path(__file__).with_name("giwa.csv")
SERIES = {15069: "Maize Grain (White)", 15067: "Cowpeas (White)"}


def download(series):
    url = f"https://fdw.fews.net/api/marketprice/?dataseries={series}&format=json&page_size=250"
    while url:
        with urlopen(url, timeout=45) as response:
            page = json.load(response)
        yield from page["results"]
        url = page["next"]


def extract(path):
    rows = []
    for series, product in SERIES.items():
        for r in download(series):
            if not "2013-11" <= r["period_date"][:7] <= "2025-01":
                continue
            expected = (series, product, "Giwa", "Monthly", "Wholesale", "Local", "100_kg", "NGN")
            fields = ("dataseries", "product", "market", "collection_schedule",
                      "price_type", "product_source", "unit", "currency")
            if tuple(r[k] for k in fields) != expected:
                raise ValueError(f"Unexpected series metadata for {series}")
            price = r["value"] if r["collection_status"] == "Published" else None
            rows.append((series, r["period_date"], r["status"], price))
    with path.open("x", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(["series", "date", "status", "ngn_per_100kg"])
        writer.writerows(rows)


def month_id(date):
    return int(date[:4]) * 12 + int(date[5:7]) - 1


def load(path):
    raw = {s: defaultdict(set) for s in SERIES}
    with path.open() as f:
        for r in csv.DictReader(f):
            if r["ngn_per_100kg"]:
                v = float(r["ngn_per_100kg"])
                if v > 0:
                    raw[int(r["series"])][month_id(r["date"])].add(v)
    return {s: {m: min(v) for m, v in months.items() if len(v) == 1}
            for s, months in raw.items()}


def score(prices):
    # Identical target months for all three estimates; no gap filling.
    errors = defaultdict(list)
    for t, actual in sorted(prices.items()):
        origin = t - 4
        if t < 2019 * 12 or origin not in prices or t - 12 not in prices:
            continue
        ratios = [prices[k] / prices[k-4] for k in range(t-12, min(prices)-1, -12)
                  if k in prices and k-4 in prices]
        if len(ratios) < 3:
            continue
        for name, guess in [("carry", prices[origin]), ("year", prices[t-12]),
                            ("seasonal ratio", prices[origin] * median(ratios))]:
            errors[name].append(abs(guess-actual)/actual * 100)
    for name, e in errors.items():
        print(f"{name:15} n={len(e)} mean APE {mean(e):.1f}% median APE {median(e):.1f}%")


def compare(data):
    print("June to October price changes; equal June gross value, fixed quantities")
    changes = []
    for year in range(2014, 2025):
        j = year * 12 + 5
        if all(j in p and j+4 in p for p in data.values()):
            a, b = [100*(p[j+4]/p[j]-1) for p in data.values()]
            changes.append((a, b, (a+b)/2))
            print(year, *(f"{x:+.1f}%" for x in changes[-1]))
    print("Worst", *(f"{min(col):+.1f}%" for col in zip(*changes)))
    print("Both fell:", sum(a < 0 and b < 0 for a, b, _ in changes), "/", len(changes))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", type=Path, help="Download from FEWS into a NEW file")
    args = parser.parse_args()
    if args.refresh:
        extract(args.refresh)
    prices = load(args.refresh or DATA)
    for series, months in prices.items():
        print(SERIES[series], len(months), "usable months")
        score(months)
    compare(prices)
