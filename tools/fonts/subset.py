"""Makes the game's own small copies of its fonts (fonts/*.woff2).
     pip install fonttools brotli
     python3 tools/fonts/subset.py <folder with node_modules/@fontsource> [out folder]
   Shippori Mincho is cut down to the characters the game really uses: run this again after adding Japanese text.
   Pirata One gets its long vowels from the latin-ext file; IM Fell has none, so ō ū ī are put together from the plain
   letter and a macron. Fonts: npm i @fontsource/shippori-mincho @fontsource/pirata-one @fontsource/im-fell-english @fontsource/im-fell-english-sc"""
import glob, os, sys, tempfile
from fontTools.ttLib import TTFont
from fontTools import subset, merge
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent

GAME = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC = os.path.join(sys.argv[1], 'node_modules/@fontsource') if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(GAME, 'fonts')
TMP = tempfile.mkdtemp()
LONG = {'ō': 'o', 'Ō': 'O', 'ū': 'u', 'ī': 'i'}


def used():
    txt = set()
    for p in glob.glob(GAME + '/src/**/*.js', recursive=True) + [GAME + '/index.html'] + glob.glob(GAME + '/styles/*.css'):
        txt |= {ch for ch in open(p, encoding='utf8').read() if 0x2010 <= ord(ch) < 0x1F000}
    return {ord(c) for c in txt}


def opts():
    o = subset.Options()
    o.layout_features = []
    o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'BASE', 'vhea', 'vmtx', 'VORG', 'DSIG', 'STAT']
    o.hinting = False
    o.notdef_outline = True
    o.name_IDs = [1, 2, 3, 4, 6]
    return o


def pieces(files, need, tag):
    parts, got = [], set()
    for f in files:
        t = TTFont(f)
        w = (set(t.getBestCmap()) & need) - got
        if not w:
            continue
        s = subset.Subsetter(opts())
        s.populate(unicodes=w)
        s.subset(t)
        t.flavor = None
        p = f'{TMP}/{tag}_{len(parts)}.ttf'
        t.save(p)
        parts.append(p)
        got |= w
    return parts, need - got


def write(parts, name):
    m = merge.Merger().merge(parts) if len(parts) > 1 else TTFont(parts[0])
    m.flavor = 'woff2'
    out = os.path.join(OUT, name)
    m.save(out)
    print(name, os.path.getsize(out), 'bytes,', len(m.getBestCmap()), 'characters')


def shippori(need):
    def order(f):
        k = os.path.basename(f).split('-')[2]
        return (0, int(k)) if k.isdigit() else (1, 0)
    for wt in (500, 800):
        files = sorted(glob.glob(f'{SRC}/shippori-mincho/files/shippori-mincho-*-{wt}-normal.woff2'), key=order)
        parts, missing = pieces(files, need, f'sm{wt}')
        print(wt, 'not in the font:', ''.join(chr(c) for c in sorted(missing)))
        write(parts, f'shippori-mincho-{wt}.woff2')


def pirata():
    F = f'{SRC}/pirata-one/files/pirata-one-'
    base = set(TTFont(F + 'latin-400-normal.woff2').getBestCmap())
    parts, _ = pieces([F + 'latin-400-normal.woff2', F + 'latin-ext-400-normal.woff2'], base | {ord(c) for c in LONG}, 'pirata')
    write(parts, 'pirata-one.woff2')


def fell(src, name):
    """a macron drawn over the plain letter"""
    t = TTFont(f'{SRC}/{src}')
    glyf, hmtx, cmap = t['glyf'], t['hmtx'], t.getBestCmap()
    order = t.getGlyphOrder()
    mac = cmap.get(0xAF) or cmap.get(0x2C9) or cmap.get(0x2D)
    for ch, plain in LONG.items():
        if ord(ch) in cmap:
            continue
        b = cmap[0x131] if plain == 'i' and 0x131 in cmap else cmap[ord(plain)]
        B, M = glyf[b], glyf[mac]
        lift = round((B.yMax - B.yMin) * 0.13)
        g = Glyph()
        g.numberOfContours = -1
        g.components = []
        for n, dx, dy in ((b, 0, 0), (mac, round((B.xMin + B.xMax) / 2 - (M.xMin + M.xMax) / 2), B.yMax + lift - M.yMin)):
            c = GlyphComponent()
            c.glyphName, c.x, c.y, c.flags = n, dx, dy, 0x204
            g.components.append(c)
        new = f'uni{ord(ch):04X}'
        order.append(new)
        t.setGlyphOrder(order)
        glyf.glyphs[new] = g
        glyf.glyphOrder = order
        hmtx[new] = hmtx[b]
        g.recalcBounds(glyf)
        for tab in t['cmap'].tables:
            if tab.isUnicode():
                tab.cmap[ord(ch)] = new
    t['maxp'].numGlyphs = len(order)
    t.flavor = None
    p = f'{TMP}/{name}.ttf'
    t.save(p)
    write([p], name + '.woff2')


os.makedirs(OUT, exist_ok=True)
need = used()
print(len(need), 'characters beyond the ordinary ones are used')
shippori(need)
pirata()
fell('im-fell-english/files/im-fell-english-latin-400-normal.woff2', 'im-fell-english')
fell('im-fell-english/files/im-fell-english-latin-400-italic.woff2', 'im-fell-english-italic')
fell('im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2', 'im-fell-english-sc')
