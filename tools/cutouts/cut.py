#!/usr/bin/env python3
"""Cuts figures out of the story panels for the 3D cutscenes (src/story/cinema).

    python3 tools/cutouts/cut.py [name …]        writes art/cut/<name>.webp and art/cut/index.json
    python3 tools/cutouts/cut.py --sheet out.jpg [name …]   a contact sheet over blue, to check the edges

cuts.json holds one entry per figure:
    "halden": { "src": "ref-halden", "poly": [[x, y], …], … }     coordinates in percent of the panel
      poly    a loose lasso; everything dark that touches the lasso is treated as background and dropped
      close   how wide a gap in the outline to bridge first, in the art's own pixels (default 2)
      exact   true: the lasso IS the edge (for figures drawn against a light sky)
      dark    true: the figure is a dark shape on a light sky
      solid   extra lassos that are always kept; `hole` lassos that are always dropped
      red     false: ignore red ink that belongs to something else
      min     drop loose bits smaller than this many of the art's pixels (default 30)
      res     texels per art pixel in the output (default 2.6)

The art's pixels are not on one even grid, so a figure is not copied pixel for pixel: its shapes are kept as smooth
fields and the cutscene's ink shader redraws them on the picture's own grid, at any size, with no shimmer.
    red    how much of the spot is bone (white)      green  how much is red ink
    blue   checkerboard halftone                     alpha  the figure and a rim of ink round it"""
import json, os, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
ART = os.path.join(ROOT, 'art', 'manga')
OUT = os.path.join(ROOT, 'art', 'cut')


def load(src):
    for e in ('.webp', '.png', '.jpg'):
        p = os.path.join(ART, src + e)
        if os.path.exists(p):
            return cv2.imread(p).astype(np.float32) / 255
    raise SystemExit('no panel called ' + src)


def disc(r):
    r = max(1, int(round(r)))
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def poly_mask(h, w, polys):
    m = np.zeros((h, w), np.uint8)
    for p in polys:
        cv2.fillPoly(m, [np.round(np.array(p, np.float32) * [w / 100, h / 100]).astype(np.int32)], 1)
    return m


def cut(spec):
    im = load(spec['src'])
    h, w = im.shape[:2]
    px = spec.get('px') or (6.0 if max(w, h) >= 1100 else 3.0)
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    red = ((r - np.maximum(g, b)) > .2).astype(np.uint8)
    if spec.get('red') is False:
        red[:] = 0
    lum = im.max(2)
    bone = ((lum > spec.get('cut', .45)) & ((r - np.maximum(g, b)) <= .2)).astype(np.uint8)
    inside = poly_mask(h, w, [spec['poly']]) if 'poly' in spec else np.ones((h, w), np.uint8)
    fg = ((bone | red) & inside).astype(np.uint8)
    if spec.get('exact'):
        mask = inside.copy()
    elif spec.get('dark'):
        mask = cv2.morphologyEx((1 - bone) & inside, cv2.MORPH_OPEN, disc(.4 * px))
    else:
        c = spec.get('close', 2) * px
        pad = int(c * 2 + 4)
        f = cv2.copyMakeBorder(fg, pad, pad, pad, pad, cv2.BORDER_CONSTANT)
        f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, disc(c / 2 + 1))
        ff = np.zeros((f.shape[0] + 2, f.shape[1] + 2), np.uint8)
        fl = f.copy()
        cv2.floodFill(fl, ff, (0, 0), 2)
        mask = (fl != 2).astype(np.uint8)[pad:-pad, pad:-pad]
        mask &= cv2.dilate(inside, disc(1))
    if 'solid' in spec:
        mask |= poly_mask(h, w, spec['solid'])
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < spec.get('min', 30) * px * px:
            mask[lab == i] = 0
    if 'hole' in spec:
        mask &= 1 - poly_mask(h, w, spec['hole'])
    rim = spec.get('rim', 1.0)
    soft = mask if spec.get('exact') or spec.get('dark') or not rim else cv2.dilate(mask, disc(rim * px * .75))
    # halftone: where every spot differs from its neighbour one square across and one down, and matches the diagonal one
    bf = bone.astype(np.float32)
    chk = np.zeros((h, w), np.float32)
    for k in (.5, .75, 1, 1.25, 1.5, 2):
        d = max(2, int(round(px * k)))
        sh = lambda x, y: np.roll(np.roll(bone, -y, 0), -x, 1)
        ok = ((bone != sh(d, 0)) & (bone != sh(0, d)) & (bone == sh(d, d)) & (bone == sh(2 * d, 0)) & (bone == sh(0, 2 * d))).astype(np.float32)
        ok = np.maximum(ok, np.roll(np.roll(ok, d, 0), d, 1))
        chk = np.maximum(chk, cv2.GaussianBlur(ok, (0, 0), max(1.5, 1.0 * k) * px))
    chk = (chk > spec.get('tone', .4)).astype(np.uint8)
    chk = cv2.morphologyEx(chk, cv2.MORPH_OPEN, disc(1.2 * px)) & mask
    bf = np.where(mask > 0, bf, 0)
    rf = np.where(mask > 0, red.astype(np.float32), 0)
    ys, xs = np.where(soft)
    m = int(px * 1.5)
    x0, x1, y0, y1 = max(0, xs.min() - m), min(w, xs.max() + m), max(0, ys.min() - m), min(h, ys.max() + m)
    s = spec.get('res', 2.6) / px
    size = (max(8, int((x1 - x0) * s)), max(8, int((y1 - y0) * s)))
    ch = []
    for a in (bf, rf, chk.astype(np.float32), soft.astype(np.float32)):
        a = cv2.GaussianBlur(a, (0, 0), .42 * px)[y0:y1, x0:x1]
        ch.append(cv2.resize(a, size, interpolation=cv2.INTER_AREA))
    # outside the figure the ink runs on, so nothing pale bleeds in at the edge
    out = np.dstack([ch[2], ch[1], ch[0], ch[3]])
    # `at` is where it sat in its panel, so pieces of one panel can be put back together at different depths
    return (np.clip(out, 0, 1) * 255).astype(np.uint8), {'w': size[0], 'h': size[1], 'px': round((x1 - x0) / px, 1), 'py': round((y1 - y0) / px, 1), 'at': [round(100 * x0 / w, 2), round(100 * y0 / h, 2), round(100 * (x1 - x0) / w, 2), round(100 * (y1 - y0) / h, 2)], 'ar': round(w / h, 4)}


def look(rgba, z=1):
    """as the shader will draw it, over blue"""
    r = rgba.astype(np.float32) / 255
    h, w = r.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    bone = np.where(r[..., 0] > .5, ((xx // 2 + yy // 2) & 1) == 0, r[..., 2] > .5)
    c = np.where(bone[..., None], (216, 230, 236), (12, 10, 12)).astype(np.uint8)
    c[r[..., 1] > .45] = (32, 28, 190)
    c[r[..., 3] < .5] = (120, 70, 30)
    return c


if __name__ == '__main__':
    a = sys.argv[1:]
    sheet = None
    if a and a[0] == '--sheet':
        sheet, a = a[1], a[2:]
    specs = json.load(open(os.path.join(HERE, 'cuts.json')))
    os.makedirs(OUT, exist_ok=True)
    ip = os.path.join(OUT, 'index.json')
    idx = json.load(open(ip)) if os.path.exists(ip) else {}
    tiles = []
    for n, sp in specs.items():
        if n.startswith('//') or (a and n not in a):
            continue
        rgba, info = cut(sp)
        cv2.imwrite(os.path.join(OUT, n + '.webp'), rgba, [cv2.IMWRITE_WEBP_QUALITY, 86])
        idx[n] = info
        print(f"{n:18s} {info['w']}x{info['h']}  {os.path.getsize(os.path.join(OUT, n + '.webp')) // 1024} KB")
        if sheet:
            v = look(rgba)
            k = 300 / v.shape[0]
            v = cv2.resize(v, (max(40, int(v.shape[1] * k)), 300), interpolation=cv2.INTER_NEAREST)
            cv2.putText(v, n, (4, 13), 0, .42, (90, 255, 255), 1)
            tiles.append(v)
    idx = {k: idx[k] for k in sorted(idx) if k in specs}
    json.dump(idx, open(ip, 'w'), separators=(',', ':'))
    if sheet:
        rows, row, x = [], [], 0
        for t in tiles:
            if x + t.shape[1] > 1800 and row:
                rows.append(row); row, x = [], 0
            row.append(t); x += t.shape[1] + 6
        rows.append(row)
        img = np.full((306 * len(rows), 1800, 3), 40, np.uint8)
        for j, r in enumerate(rows):
            x = 0
            for t in r:
                q = t[:, :1800 - x]; img[j * 306:j * 306 + 300, x:x + q.shape[1]] = q; x += t.shape[1] + 6
        cv2.imwrite(sheet, img, [cv2.IMWRITE_JPEG_QUALITY, 88])
