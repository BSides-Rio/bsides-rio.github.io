
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert('RGB')
W, H = im.size
arr = np.asarray(im).astype(np.float32) / 255

P = {
 'hero': [(765,0),(1129,0),(1129,1600),(800,1600),(800,1520),(700,1490),(640,1485),(570,1510),(550,1495),(480,1440),(482,1385),(520,1330),(530,1200),(545,1050),(555,930),(560,840),(572,790),(590,700),(598,665),(615,640),(618,615),(640,585),(690,575),(745,590),(762,575),(762,462),(680,462),(675,370),(722,352),(552,352),(552,300),(600,258),(650,235),(700,238),(765,230)],
 'facade': [(0,0),(280,0),(285,372),(360,372),(360,740),(300,742),(330,800),(328,845),(255,845),(252,900),(238,960),(245,1255),(150,1270),(0,1290)],
 'street': [(250,555),(420,600),(600,645),(790,700),(790,1600),(0,1600),(0,1100),(250,1100)],
}

def mask(poly, feather=1.5, grow=0):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    if grow: m = m.filter(ImageFilter.MaxFilter(grow*2+1))
    if feather: m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(m).astype(np.float32) / 255

def down(a):
    h, w = a.shape[:2]
    h2, w2 = (h+1)//2, (w+1)//2
    pad = np.zeros((h2*2, w2*2) + a.shape[2:], np.float32)
    pad[:h, :w] = a
    return pad.reshape(h2, 2, w2, 2, *a.shape[2:]).mean(axis=(1, 3))

def up(a, shape):
    r = np.repeat(np.repeat(a, 2, 0), 2, 1)[:shape[0], :shape[1]]
    img = Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255

def pushpull(rgb, w):
    if min(w.shape) <= 2:
        tot = w.sum()
        mean = (rgb * w[..., None]).sum((0, 1)) / max(tot, 1e-6)
        return np.broadcast_to(mean, rgb.shape).copy()
    sw = down(w)
    srgb = down(rgb * w[..., None]) / np.maximum(sw, 1e-6)[..., None]
    filled = pushpull(srgb, np.clip(sw * 4, 0, 1))
    u = up(filled, w.shape)
    return rgb * w[..., None] + u * (1 - w[..., None])

def inpaint(holes):
    known = 1 - holes
    known = (known > 0.999).astype(np.float32)
    return pushpull(arr, known)

m = {k: mask(v, feather=1.5, grow=3) for k, v in P.items()}
g = {k: mask(v, feather=0, grow=2) for k, v in P.items()}

layers = {}
front = np.clip(g['street'] + g['facade'] + g['hero'], 0, 1)
layers['sky'] = np.dstack([inpaint(front), np.ones((H, W), np.float32)])
front = np.clip(g['facade'] + g['hero'], 0, 1)
layers['street'] = np.dstack([inpaint(front), m['street']])
layers['facade'] = np.dstack([arr, m['facade']])
layers['hero'] = np.dstack([arr, m['hero']])

meta = {}
for name, a in layers.items():
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA')
    if name == 'sky': img = img.convert('RGB')
    else:
        bbox = img.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
        meta[name] = bbox
    for width, suffix in ((W, ''), (640, '-640')):
        im2 = img if width == W else img.resize((width, round(H * width / W)), Image.LANCZOS)
        im2.save(f'{out}/{name}{suffix}.webp', quality=82 if name != 'sky' else 78, method=6)
    # full flat art for sharing
im.save(f'{out}/hekate.jpg', quality=86, optimize=True, progressive=True)

if len(sys.argv) < 4: sys.exit()
# debug overlay
dbg = im.copy().convert('RGBA')
ov = Image.new('RGBA', im.size, (0, 0, 0, 0))
d = ImageDraw.Draw(ov)
for (k, c) in (('street', (0, 160, 255, 90)), ('facade', (255, 0, 200, 90)), ('hero', (255, 210, 0, 90))):
    d.polygon(P[k], fill=c, outline=(255, 255, 255, 255))
Image.alpha_composite(dbg, ov).convert('RGB').resize((565, 800)).save(sys.argv[3] + '/debug.png')
Image.fromarray((layers['sky'][..., :3] * 255).astype(np.uint8)).resize((565, 800)).save(sys.argv[3] + '/sky.png')
st = Image.fromarray((layers['street'] * 255).astype(np.uint8), 'RGBA')
bg = Image.new('RGBA', st.size, (255, 0, 255, 255)); Image.alpha_composite(bg, st).convert('RGB').resize((565, 800)).save(sys.argv[3] + '/street.png')
print(json.dumps(meta))
