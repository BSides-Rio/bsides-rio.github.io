import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

artwork_path, output_directory = sys.argv[1], sys.argv[2]
preview_directory = sys.argv[3] if len(sys.argv) > 3 else None
os.makedirs(output_directory, exist_ok=True)

artwork = Image.open(artwork_path).convert('RGB')
WIDTH, HEIGHT = artwork.size
pixels = np.asarray(artwork).astype(np.float32) / 255

OUTLINES = {
    'hero': [(765,0),(1129,0),(1129,1600),(800,1600),(800,1520),(700,1490),(640,1485),(570,1510),(550,1495),(480,1440),(482,1385),(520,1330),(530,1200),(545,1050),(555,930),(560,840),(572,790),(590,700),(598,665),(615,640),(618,615),(640,585),(690,575),(745,590),(762,575),(762,462),(680,462),(675,370),(722,352),(552,352),(552,300),(600,258),(650,235),(700,238),(765,230)],
    'facade': [(0,0),(280,0),(285,372),(360,372),(360,740),(300,742),(330,800),(328,845),(255,845),(252,900),(238,960),(245,1255),(150,1270),(0,1290)],
    'street': [(250,555),(420,600),(600,645),(790,700),(790,1600),(0,1600),(0,1100),(250,1100)],
}
PREVIEW_TINTS = {
    'street': (0, 160, 255, 90),
    'facade': (255, 0, 200, 90),
    'hero': (255, 210, 0, 90),
}
SMALL_WIDTH = 640
PREVIEW_SIZE = (565, 800)


def coverage(outline, feather_radius, grow_by):
    mask = Image.new('L', (WIDTH, HEIGHT), 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    if grow_by:
        mask = mask.filter(ImageFilter.MaxFilter(grow_by * 2 + 1))
    if feather_radius:
        mask = mask.filter(ImageFilter.GaussianBlur(feather_radius))
    return np.asarray(mask).astype(np.float32) / 255


def halve(values):
    height, width = values.shape[:2]
    half_height, half_width = (height + 1) // 2, (width + 1) // 2
    padded = np.zeros((half_height * 2, half_width * 2) + values.shape[2:], np.float32)
    padded[:height, :width] = values
    return padded.reshape(half_height, 2, half_width, 2, *values.shape[2:]).mean(axis=(1, 3))


def double(values, shape):
    repeated = np.repeat(np.repeat(values, 2, 0), 2, 1)[:shape[0], :shape[1]]
    image = Image.fromarray((np.clip(repeated, 0, 1) * 255).astype(np.uint8))
    return np.asarray(image.filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255


def fill_unknown_from_coarser_levels(colors, confidence):
    if min(confidence.shape) <= 2:
        total = confidence.sum()
        average = (colors * confidence[..., None]).sum((0, 1)) / max(total, 1e-6)
        return np.broadcast_to(average, colors.shape).copy()
    coarse_confidence = halve(confidence)
    coarse_colors = halve(colors * confidence[..., None]) / np.maximum(coarse_confidence, 1e-6)[..., None]
    coarse_filled = fill_unknown_from_coarser_levels(coarse_colors, np.clip(coarse_confidence * 4, 0, 1))
    guess = double(coarse_filled, confidence.shape)
    return colors * confidence[..., None] + guess * (1 - confidence[..., None])


def paint_over(hidden):
    visible = ((1 - hidden) > 0.999).astype(np.float32)
    return fill_unknown_from_coarser_levels(pixels, visible)


def as_image(values, mode=None):
    return Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8), mode)


soft_edges = {name: coverage(outline, feather_radius=1.5, grow_by=3) for name, outline in OUTLINES.items()}
hard_edges = {name: coverage(outline, feather_radius=0, grow_by=2) for name, outline in OUTLINES.items()}
opaque = np.ones((HEIGHT, WIDTH), np.float32)

in_front_of_sky = np.clip(hard_edges['street'] + hard_edges['facade'] + hard_edges['hero'], 0, 1)
in_front_of_street = np.clip(hard_edges['facade'] + hard_edges['hero'], 0, 1)
layers = {
    'sky': np.dstack([paint_over(in_front_of_sky), opaque]),
    'street': np.dstack([paint_over(in_front_of_street), soft_edges['street']]),
    'facade': np.dstack([pixels, soft_edges['facade']]),
    'hero': np.dstack([pixels, soft_edges['hero']]),
}

bounding_boxes = {}
for name, values in layers.items():
    layer = as_image(values, 'RGBA')
    if name == 'sky':
        layer = layer.convert('RGB')
    else:
        bounding_boxes[name] = layer.getchannel('A').point(lambda alpha: 255 if alpha > 3 else 0).getbbox()
    for width, suffix in ((WIDTH, ''), (SMALL_WIDTH, f'-{SMALL_WIDTH}')):
        resized = layer if width == WIDTH else layer.resize((width, round(HEIGHT * width / WIDTH)), Image.LANCZOS)
        resized.save(f'{output_directory}/{name}{suffix}.webp', quality=78 if name == 'sky' else 82, method=6)

artwork.save(f'{output_directory}/hekate.jpg', quality=86, optimize=True, progressive=True)

if preview_directory is None:
    sys.exit()

tints = Image.new('RGBA', artwork.size, (0, 0, 0, 0))
pen = ImageDraw.Draw(tints)
for name, tint in PREVIEW_TINTS.items():
    pen.polygon(OUTLINES[name], fill=tint, outline=(255, 255, 255, 255))
outlines_preview = Image.alpha_composite(artwork.convert('RGBA'), tints)
outlines_preview.convert('RGB').resize(PREVIEW_SIZE).save(f'{preview_directory}/debug.png')

as_image(layers['sky'][..., :3]).resize(PREVIEW_SIZE).save(f'{preview_directory}/sky.png')

street = as_image(layers['street'], 'RGBA')
magenta = Image.new('RGBA', street.size, (255, 0, 255, 255))
Image.alpha_composite(magenta, street).convert('RGB').resize(PREVIEW_SIZE).save(f'{preview_directory}/street.png')

print(json.dumps(bounding_boxes))
