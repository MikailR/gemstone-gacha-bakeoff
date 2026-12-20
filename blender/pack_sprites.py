"""Pack rendered frames into web assets: 4x3 rocking sheet, a still plate and a thumbnail per stone.
Usage: python3 blender/pack_sprites.py   (needs Pillow with WebP)"""
import os, glob
from PIL import Image, ImageEnhance
import colorsys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "frames")
DST = os.path.join(HERE, "..", "public", "assets")
os.makedirs(DST, exist_ok=True)
COLS, ROWS, N = 4, 3, 12
# light grade per stone (saturation) so pale species keep their body colour on a dark ground
GRADE = {"padparadscha": 1.55, "ceylon": 1.3, "alexandrite": 1.3, "paraiba": 1.25, "spinel": 1.15, "topaz": 1.1}


def grade(im, k):
    if k == 1.0:
        return im
    a = im.getchannel("A")
    rgb = ImageEnhance.Color(im.convert("RGB")).enhance(k)
    rgb.putalpha(a)
    return rgb


def glare(im):
    """Share of the stone covered by colourless table reflections; the calmest frame becomes the still plate."""
    small = im.resize((96, 96))
    n = w = 0
    for r, g, b, a in small.getdata():
        if a > 128:
            n += 1
            if min(r, g, b) > 185:
                w += 1
    return w / max(n, 1)


names = sorted({os.path.basename(p).rsplit("_", 1)[0] for p in glob.glob(os.path.join(SRC, "*_*.png"))})
for name in names:
    frames = [os.path.join(SRC, f"{name}_{i:02d}.png") for i in range(N)]
    if not all(os.path.exists(f) for f in frames):
        print("skip (incomplete):", name)
        continue
    ims = [grade(Image.open(f).convert("RGBA"), GRADE.get(name, 1.0)) for f in frames]
    s = ims[0].width
    sheet = Image.new("RGBA", (s * COLS, s * ROWS), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        sheet.paste(im, ((i % COLS) * s, (i // COLS) * s))
    sheet.save(os.path.join(DST, f"gem-{name}.webp"), "WEBP", quality=88, method=6)
    still = min(ims[2:10], key=glare)
    still.save(os.path.join(DST, f"gem-{name}-plate.webp"), "WEBP", quality=92, method=6)
    still.resize((176, 176), Image.LANCZOS).save(os.path.join(DST, f"gem-{name}-thumb.webp"), "WEBP", quality=88, method=6)
    print("packed:", name)
