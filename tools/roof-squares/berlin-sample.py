"""Generate an offline input to shapes.mjs from Geofabrik's Berlin OSM extract.
Run with pyosmium installed. Output contains only closed ways with a roof shape.
Map data © OpenStreetMap contributors, ODbL 1.0.
"""
import json
from pathlib import Path
import sys
import osmium

# The five Berlin test locations. Keep a buffer for overlapping game squares.
centres = [(52.52, 13.405), (52.481, 13.436), (52.434, 13.259),
           (52.5145, 13.3501), (52.5163, 13.3777)]


class Roofs(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.records = []

    def way(self, way):
        tags = way.tags
        if not way.is_closed() or 'roof:shape' not in tags or tags.get('building', 'no') == 'no':
            return
        if len(way.nodes) < 4 or not all(n.location.valid() for n in way.nodes):
            return
        if not any(abs(way.nodes[0].lat - lat) < 0.014 and abs(way.nodes[0].lon - lon) < 0.023
                   for lat, lon in centres):
            return
        self.records.append({
            'id': f'w{way.id}',
            'tags': {key: tags[key] for key in ('roof:shape', 'height', 'building:levels') if key in tags},
            'rings': [{'outer': True, 'pts': [[p.lon, p.lat] for p in way.nodes]}]
        })


if __name__ == '__main__':
    sample = Roofs()
    sample.apply_file(sys.argv[1], locations=True)
    target = Path('.cache/berlin-sample/52.0000_13.0000_53.0000_14.0000.json')
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(sample.records))
