"""Trial, 6 December 2026: draws rostock.json (rostock.mjs) as two maps: red-brown roofs on houses in % per 200 m
square, and the defaults that gives every building. Needs Pillow; writes rostock-clusters.png."""
import json, colorsys, statistics as st, zlib
from PIL import Image, ImageDraw, ImageFont
d=json.load(open('rostock.json')); W,H=d['w'],d['h']; B=d['blds']
CELL=200
def srgb(v): return round(255*min(1,max(0,v/10000*3.2))**(1/2.2))
def boost(c,k=1.5):
    h,l,s=colorsys.rgb_to_hls(*[x/255 for x in c]); r,g,b=colorsys.hls_to_rgb(h,l,min(1,s*k)); return (round(r*255),round(g*255),round(b*255))
def usable(v): r,g,b,n=v; return r>0 and (n-r)/(n+r) < 0.3   # leave out pixels where trees cover the roof
def red(v): r,g,b,n=v; return r>1.12*g and r>1.3*b
cells={}
for b in B:
    b['size']='small' if b['area']<400 else 'large'
    k=(int(b['cx']//CELL),int(b['cy']//CELL)); b['cell']=k
    if usable(b['sat']): cells.setdefault(k,{'small':[],'large':[]})[b['size']].append(b['sat'])
def est(k,size):
    # this square's readings; with fewer than 6, the 3 x 3 squares around it
    v=cells.get(k,{}).get(size,[])
    if len(v)<6: v=[x for dx in (-1,0,1) for dy in (-1,0,1) for x in cells.get((k[0]+dx,k[1]+dy),{}).get(size,[])]
    if len(v)<6: return None
    reds=[x for x in v if red(x)]; greys=[x for x in v if not red(x)]
    med=lambda a:tuple(srgb(st.median([x[i] for x in a])) for i in range(3)) if a else None
    return len(reds)/len(v), med(reds), med(greys)
S=0.383  # pixels per metre
img=Image.new('RGB',(round(W*S),round(H*S)*2+110),(24,26,30)); dr=ImageDraw.Draw(img)
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
except: font=ImageFont.load_default()
off2=round(H*S)+60
# top: share of red-brown roofs on houses per 200 m square
for k in cells:
    e=est(k,'small')
    if not e: continue
    s=e[0]; col=(round(40+190*s),round(70-30*s),round(80-40*s))
    x0,y0=k[0]*CELL*S,k[1]*CELL*S; dr.rectangle([x0,y0,x0+CELL*S-1,y0+CELL*S-1],fill=col)
    dr.text((x0+6,y0+6),f"{round(100*s)}",fill=(240,240,240),font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18) if font else None)
for b in B: dr.polygon([(x*S,y*S) for x,y in b['ring']],outline=(15,15,15))
dr.text((10,round(H*S)+16),"Above: red-brown roofs on houses (under 400 m2), % per 200 m square, from ESA's 10 m satellite picture 2021",fill=(230,230,230),font=font)
# bottom: the defaults it gives every building
for b in B:
    e=est(b['cell'],b['size']) or est(b['cell'],'small' if b['size']=='large' else 'large')
    if not e: col=(120,120,120)
    else:
        s,rc,gc=e; pick=(zlib.crc32(f"{b['cx']:.0f},{b['cy']:.0f}".encode())%1000)/1000 < s
        col=boost(rc,3.0) if (pick and rc) else tuple(round(0.9*x) for x in boost(gc,0.4)) if gc else boost(rc,3.0)
    dr.polygon([(x*S,y*S+off2) for x,y in b['ring']],fill=col)
dr.text((10,img.size[1]-40),"Below: the defaults this gives: in each square, that share of houses red-brown, the rest grey (colours as measured, red made stronger)",fill=(230,230,230),font=font)
img.save('rostock-clusters.png'); print(img.size, len(cells),'squares with readings')
