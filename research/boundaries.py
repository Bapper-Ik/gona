"""Run python3 research/boundaries.py path/to/ADM1.geojson (Shapely 2.2)."""
import json
import sys
from pathlib import Path

import shapely
from shapely.geometry import shape
from shapely.ops import polylabel

# GRID3 Nigeria state boundaries (2022), geoBoundaries gbOpen, CC BY 4.0.
URL = ('https://www.geoboundaries.org/data/snapshots/'
       '1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/'
       'gbOpen/NGA/ADM1/geoBoundaries-NGA-ADM1.geojson')
SRC = Path(__file__).resolve().parents[1] / 'src'


def project(lon, lat):
    return round((lon - 2.5) * 60), round((14.1 - lat) * 61)


def convert(features):
    shapes = [shape(f['geometry']) for f in features]
    assert shapely.coverage_is_valid(shapes)
    # Simplify shared borders together to avoid cracks between neighbours.
    simplified = shapely.coverage_simplify(shapes, tolerance=0.03)
    result = {}
    for feature, geometry in zip(features, simplified):
        props = feature['properties']
        name = props['shapeName'].replace('Abuja Federal Capital Territory', 'FCT')
        parts = shapely.get_parts(geometry)
        center = polylabel(max(parts, key=lambda p: p.area), tolerance=0.004)
        path = ''
        for part in parts:
            for ring in [part.exterior, *part.interiors]:
                pts = [project(*xy) for xy in list(ring.coords)[:-1]]
                if len(set(pts)) >= 3:
                    path += 'M' + ' '.join(f'{x},{y}' for x, y in pts) + 'Z'
        result[name] = dict(path=path, center=project(center.x, center.y),
                            code=props['shapeISO'][3:])
    assert result.keys() == json.loads((SRC/'regional.json').read_text())['kgPerHa'].keys()
    return result


if __name__ == '__main__':
    data = convert(json.loads(Path(sys.argv[1]).read_text())['features'])
    (SRC/'boundaries.json').write_text(json.dumps(data, indent=2, sort_keys=True)+'\n')
