"""Rank reviewed opportunities from aggregated Search Analytics rows. No network access."""
import csv
import json
import sys
from collections import defaultdict

def rank(rows):
    groups = defaultdict(lambda: [0,0,0.0,{}])
    for row in rows:
        key = (row['city'].strip(),row['language'].strip())
        clicks, views, position = int(row['clicks']),int(row['impressions']),float(row['position'])
        if not all(key) or not 0 <= clicks <= views or not 1 <= position <= 1000:
            raise ValueError('Check city, language, clicks, impressions and position')
        stats = groups[key]
        stats[0] += clicks
        stats[1] += views
        stats[2] += position*views
        q = row['query'].strip()
        stats[3][q] = stats[3].get(q,0)+views
    results = []
    for (city,language),(clicks,views,total,queries) in groups.items():
        if not views: continue
        position = total/views
        results.append(dict(city=city,language=language,impressions=views,clicks=clicks,
            ctr_pct=round(100*clicks/views,2),position=round(position,1),
            review='near first page' if 4<=position<=20 else 'inspect intent',
            queries=sorted(queries,key=queries.get,reverse=True)[:5]))
    return sorted(results,key=lambda r:(r['review']!='near first page',-r['impressions']))

if __name__ == '__main__':
    with open(sys.argv[1],encoding='utf-8-sig',newline='') as source:
        print(json.dumps(rank(csv.DictReader(source)),ensure_ascii=False,indent=2))
