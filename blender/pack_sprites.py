"""Pack rendered frames into 4x4 WebP sprite sheets + thumbnails.
Usage: python3 blender/pack_sprites.py <raw_dir> <out_dir> [--allow-partial]
"""
import sys, os
from PIL import Image, ImageEnhance

RAW, OUT = sys.argv[1], sys.argv[2]
PARTIAL = '--allow-partial' in sys.argv
STONES = ['spinel', 'topaz', 'ceylon', 'padparadscha', 'alexandrite', 'paraiba', 'emerald', 'ruby', 'kashmir']
GRADE = {  # (saturation, contrast, brightness) — a light print grade per stone
    'topaz': (1.5, 1.12, 0.98), 'spinel': (1.2, 1.1, 1.0), 'ceylon': (1.15, 1.1, 1.0),
    'padparadscha': (1.3, 1.08, 1.02), 'alexandrite': (1.2, 1.1, 1.0), 'paraiba': (1.3, 1.1, 1.0),
    'emerald': (1.25, 1.12, 0.98), 'ruby': (1.25, 1.14, 0.96), 'kashmir': (1.25, 1.12, 0.98),
}
N, COLS = 16, 4
os.makedirs(OUT, exist_ok=True)
done = []
for s in STONES:
    files = [os.path.join(RAW, f'{s}_{i:02d}.png') for i in range(N)]
    have = [f for f in files if os.path.exists(f)]
    if len(have) < N:
        if not (PARTIAL and have):
            continue
        files = [have[i % len(have)] for i in range(N)]
    sat, con, bri = GRADE[s]
    frames = []
    for f in files:
        im = Image.open(f).convert('RGBA')
        a = im.getchannel('A')
        rgb = im.convert('RGB')
        rgb = ImageEnhance.Color(rgb).enhance(sat)
        rgb = ImageEnhance.Contrast(rgb).enhance(con)
        rgb = ImageEnhance.Brightness(rgb).enhance(bri)
        rgb.putalpha(a)
        frames.append(rgb)
    w, h = frames[0].size
    sheet = Image.new('RGBA', (w * COLS, h * (N // COLS)), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        sheet.paste(fr, ((i % COLS) * w, (i // COLS) * h))
    sheet.save(os.path.join(OUT, f'{s}.webp'), 'WEBP', quality=88, method=6)
    frames[3].resize((224, 224), Image.LANCZOS).save(os.path.join(OUT, f'{s}-thumb.webp'), 'WEBP', quality=88, method=6)
    done.append(s)
print('packed', done)
