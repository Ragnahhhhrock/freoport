#!/usr/bin/env python3
"""Makes the 720x405 card thumbnails for the blog listings. Called by tools/build-blog.js.
Usage: blog-thumbs.py SRC DEST [SRC DEST ...]. Needs Pillow."""
import sys
from PIL import Image
W, H, BG = 720, 405, (11, 18, 24)
a = sys.argv[1:]
for src, dest in zip(a[::2], a[1::2]):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    wide = w / h > 2.4                       # toolbar and footer strips: show whole, on the page colour
    s = min((W - 48) / w, H / h) if wide else max(W / w, H / h)
    im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    y = (H - im.height) // 2 if wide or w >= h else 0   # tall phone shots: keep the top
    out = Image.new('RGB', (W, H), BG)
    out.paste(im, ((W - im.width) // 2, y))
    out.save(dest, quality=80, optimize=True, progressive=True)
