# Reads the pictures taken while Ramz's chat scrolls: in the part between the name and the box, the longest run of rows with no
# message colour in them. Messages stand 4 to 30 px apart, so a run over 120 px means a block of messages was not drawn.
import sys, glob, os, re
from PIL import Image
OUT = sys.argv[1]; res = {}
for f in sorted(glob.glob(OUT + '/*-*-[0-9][0-9].png')):
    im = Image.open(f).convert('RGB'); w, h = im.size; s = h / 848.0
    top, bot = int(84 * s), int(h - 84 * s); px = im.load(); run = best = 0
    for y in range(top, bot, 2):
        hit = 0
        for x in range(int(20 * s), int(w - 20 * s), 6):
            r, g, b = px[x, y]
            if (r > 246 and g > 246 and b > 246) or (abs(r - 43) < 26 and abs(g - 85) < 26 and abs(b - 207) < 26) or (r < 60 and g < 75 and b > 120) or (abs(r - g) < 10 and r > 225): hit += 1
        run = 0 if hit > 3 else run + 2; best = max(best, run)
    k = re.sub(r'-\d\d\.png$', '', os.path.basename(f)); res.setdefault(k, []).append(best)
for k, v in res.items(): print('%-40s pictures %2d, longest empty stretch %3d px, pictures with a gap over 120 px: %d' % (k, len(v), max(v), sum(1 for x in v if x > 120)))
