import os
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

background_path, foreground_path, output_directory = sys.argv[1:4]
preview_directory = sys.argv[4] if len(sys.argv) > 4 else None
os.makedirs(output_directory, exist_ok=True)

# Outlines and crops use the coordinate space of src/lib/art.ts.
ART_WIDTH, ART_HEIGHT = 1129, 1600
SCALE = 2
WIDTH, HEIGHT = ART_WIDTH * SCALE, ART_HEIGHT * SCALE
EXPORTS = {'': ART_WIDTH, '-640': 640}
OPEN_GRAPH_CROP = (0, 372, 1129, 965)

OUTLINES = {
    'facade': [(0,0),(280,0),(285,372),(360,372),(360,740),(300,742),(330,800),(328,845),(255,845),(252,900),(238,960),(245,1255),(150,1270),(0,1290)],
    'street': [(250,540),(360,574),(674,713),(662,746),(640,772),(604,770),(598,850),(620,890),(612,1040),(700,1022),(1129,1010),(1129,1600),(0,1600),(0,1100),(250,1100)],
}


def load(path, mode):
    return Image.open(path).convert(mode).resize((WIDTH, HEIGHT), Image.LANCZOS)


def coverage(outline, feather_radius, grow_by):
    mask = Image.new('L', (WIDTH, HEIGHT), 0)
    ImageDraw.Draw(mask).polygon([(x * SCALE, y * SCALE) for x, y in outline], fill=255)
    if grow_by:
        mask = mask.filter(ImageFilter.MaxFilter(grow_by * SCALE * 2 + 1))
    if feather_radius:
        mask = mask.filter(ImageFilter.GaussianBlur(feather_radius * SCALE))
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


def cut(colors, name):
    values = np.dstack([colors, coverage(OUTLINES[name], feather_radius=0.75, grow_by=1)])
    return Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8))


background = load(background_path, 'RGB')
foreground = load(foreground_path, 'RGBA')
pixels = np.asarray(background).astype(np.float32) / 255
behind_facade = coverage(OUTLINES['facade'], feather_radius=0, grow_by=2)
behind_street = np.maximum(behind_facade, coverage(OUTLINES['street'], feather_radius=0, grow_by=2))

layers = {
    'sky': Image.fromarray((np.clip(paint_over(behind_street), 0, 1) * 255).astype(np.uint8)),
    'street': cut(paint_over(behind_facade), 'street'),
    'facade': cut(pixels, 'facade'),
    'hero': foreground,
}


def export(job):
    name, suffix, width = job
    size = (width, round(ART_HEIGHT * width / ART_WIDTH))
    layer = layers[name].resize(size, Image.LANCZOS)
    layer.save(f'{output_directory}/{name}{suffix}.avif', quality=60, speed=4)
    layer.save(f'{output_directory}/{name}{suffix}.webp', quality=70, alpha_quality=60, method=6)


with ThreadPoolExecutor(4) as pool:
    list(pool.map(export, [(name, *variant) for name in layers for variant in EXPORTS.items()]))

artwork = Image.alpha_composite(background.convert('RGBA'), foreground).convert('RGB')
open_graph = artwork.crop([edge * SCALE for edge in OPEN_GRAPH_CROP]).resize((1200, 630), Image.LANCZOS)
open_graph.save(f'{output_directory}/og.jpg', quality=86, optimize=True, progressive=True)
artwork.resize((96, 136), Image.LANCZOS).save(f'{output_directory}/backdrop.webp', quality=78, method=6)

if preview_directory:
    for name, layer in layers.items():
        magenta = Image.new('RGBA', layer.size, (255, 0, 255, 255))
        preview = Image.alpha_composite(magenta, layer.convert('RGBA')).convert('RGB')
        preview.resize((565, 800)).save(f'{preview_directory}/{name}.png')
