"""Reduce successful local traces to reviewable route sketches. Distances are approximate."""
from pathlib import Path
import math, json

def simplify(points):
    if len(points)<3:
        return points
    a,b=points[0],points[-1]
    dx,dy=b[0]-a[0],b[1]-a[1]
    def distance(pt):
        x,y=pt[0]-a[0],pt[1]-a[1]
        t=max(0,min(1,(x*dx+y*dy)/max(1,dx*dx+dy*dy)))
        return math.hypot(x-dx*t,y-dy*t)
    i=max(range(1,len(points)-1),key=lambda j:distance(points[j]))
    if distance(points[i])<=10:
        return [a,b]
    return simplify(points[:i+1])[:-1]+simplify(points[i:])

out={}
for slug,points in json.loads(Path('seo/routes.json').read_text()).items():
    run=json.loads(Path('.cache/'+slug+'.trace').read_text())
    if 'failed' in run or len(run['stops'])!=len(points):
        raise ValueError('Incomplete route '+slug)
    for (x,y,*_),stop in zip(points,run['stops']):
        if math.dist((x,y),stop)>20: raise ValueError('Stale route '+slug)
    out[slug]=dict(metres=run['metres'],path=simplify(run['trace']+[run['stops'][-1]]))
Path('seo/sketches.json').write_text(json.dumps(out,separators=(',',':')).replace('},"','},\n"')+'\n')
