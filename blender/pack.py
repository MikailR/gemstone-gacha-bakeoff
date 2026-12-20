"""Packs Blender frames into WebP sprite strips (+ hi-res loupe plates) for the web app."""
import glob, os, sys
from PIL import Image
src, plates, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
names = sorted({os.path.basename(f).rsplit('_', 1)[0] for f in glob.glob(f'{src}/*.png')})
for n in names:
    fs = sorted(glob.glob(f'{src}/{n}_*.png'))
    if len(fs) < 9: continue
    ims = [Image.open(f).convert('RGBA') for f in fs]
    w = ims[0].width
    strip = Image.new('RGBA', (w * len(ims), w), (0, 0, 0, 0))
    for i, im in enumerate(ims): strip.paste(im, (i * w, 0))
    strip.save(f'{out}/{n}-strip.webp', quality=86, method=6)
    hi = f'{plates}/{n}_00.png'
    plate = Image.open(hi).convert('RGBA') if os.path.exists(hi) else ims[len(ims) // 2].resize((1000, 1000), Image.LANCZOS)
    plate.save(f'{out}/{n}-plate.webp', quality=88, method=6)
    print(n, os.path.getsize(f'{out}/{n}-strip.webp') // 1024, 'KB strip', os.path.getsize(f'{out}/{n}-plate.webp') // 1024, 'KB plate')
