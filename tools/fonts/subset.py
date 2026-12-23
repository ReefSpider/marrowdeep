# collects every Japanese character the game uses and builds one small font per weight
import glob,os,sys,io
from fontTools.ttLib import TTFont
from fontTools import subset, merge
G='/home/claude/marrowdeep'; F='/home/claude/qa/three/node_modules/@fontsource/shippori-mincho/files/'
txt=set()
for p in glob.glob(G+'/src/**/*.js',recursive=True)+[G+'/index.html']+glob.glob(G+'/styles/*.css'):
    for ch in open(p,encoding='utf8').read():
        if ord(ch)>=0x2010: txt.add(ch)
need={ord(c) for c in txt if ord(c)<0x1F000}
print(len(need),'characters used')
OUT=G+'/fonts/'; os.makedirs(OUT,exist_ok=True)
for wt in (500,800):
    parts=[]; got=set()
    files=[f for f in glob.glob(F+f'shippori-mincho-*-{wt}-normal.woff2')]
    def key(f):
        k=os.path.basename(f).split('-')[2]
        return (0,int(k)) if k.isdigit() else (1,0)
    for f in sorted(files,key=key):
        t=TTFont(f); cm=set(t.getBestCmap()); w=(cm&need)-got
        if not w: continue
        o=subset.Options(); o.layout_features=[]; o.drop_tables+=['GSUB','GPOS','GDEF','BASE','vhea','vmtx','VORG','DSIG','STAT']; o.hinting=False; o.notdef_outline=True; o.name_IDs=[1,2,3,4,6]
        s=subset.Subsetter(o); s.populate(unicodes=w); s.subset(t); t.flavor=None
        p=f'/tmp/sm_{wt}_{len(parts)}.ttf'; t.save(p); parts.append(p); got|=w
    print(wt,len(parts),'pieces, missing:',''.join(chr(c) for c in sorted(need-got))[:200])
    m=merge.Merger().merge(parts); m.flavor='woff2'; out=OUT+f'shippori-mincho-{wt}.woff2'; m.save(out); print(out,os.path.getsize(out))
