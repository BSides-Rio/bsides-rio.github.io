/** Official BSides Rio artwork (event produced by Hekate), split into depth layers by scripts/art-layers.py. */
export const W = 1129;
export const H = 1600;

/** A region of the artwork in its native pixels: x, y, width, height. */
export type Rect = readonly [x: number, y: number, width: number, height: number];
export const FULL: Rect = [0, 0, W, H];

/** Back to front. Depth 1 moves the most. */
export const layers = [
  { name: 'sky', depth: 0.08 },
  { name: 'street', depth: 0.35 },
  { name: 'facade', depth: 0.7 },
  { name: 'hero', depth: 1 },
] as const;
export type Layer = (typeof layers)[number]['name'];

/** Framings of the artwork reused across pages. */
export const spots = {
  schedule: [250, 90, 520, 650],
  speakers: [460, 520, 440, 640],
  contact: [790, 820, 339, 470],
  conduct: [790, 230, 339, 640],
  radio: [0, 640, 360, 340],
  cat: [865, 1020, 190, 280],
  sign: [215, 290, 230, 520],
} as const satisfies Record<string, Rect>;
export type Spot = keyof typeof spots;

export type Effect = { kind: string; layer: Layer; rect: Rect };

/** Light and motion painted over details of the artwork, attached to the layer they belong to. */
export const effects: Effect[] = [
  { kind: 'fireflies', layer: 'sky', rect: [360, 190, 280, 260] },
  { kind: 'neon', layer: 'facade', rect: [300, 376, 54, 364] },
  { kind: 'awning', layer: 'facade', rect: [150, 700, 190, 190] },
  { kind: 'digits', layer: 'facade', rect: [180, 806, 68, 44] },
  { kind: 'tv', layer: 'facade', rect: [196, 38, 52, 118] },
  { kind: 'tv late', layer: 'facade', rect: [128, 386, 64, 88] },
  { kind: 'beam', layer: 'hero', rect: [380, 345, 400, 700] },
  { kind: 'bulb', layer: 'hero', rect: [596, 316, 118, 48] },
  { kind: 'holo', layer: 'hero', rect: [892, 282, 153, 222] },
  { kind: 'monitor', layer: 'hero', rect: [905, 868, 92, 86] },
  { kind: 'eye', layer: 'hero', rect: [890, 1064, 25, 12] },
  { kind: 'eye', layer: 'hero', rect: [922, 1065, 25, 12] },
  { kind: 'collar', layer: 'hero', rect: [911, 1117, 22, 22] },
  { kind: 'ember', layer: 'hero', rect: [592, 658, 12, 12] },
  { kind: 'led', layer: 'hero', rect: [962, 1352, 14, 74] },
];

const percent = (value: number, total: number) => +((value / total) * 100).toFixed(3) + '%';

/** Absolute position, in percent of the artwork, for an element covering `rect`. */
export function place([x, y, width, height]: Rect) {
  return `left:${percent(x, W)};top:${percent(y, H)};width:${percent(width, W)};height:${percent(height, H)}`;
}

/** CSS custom properties that describe a framing for Scene. */
export function frame(prefix: string, [x, y, width, height]: Rect) {
  return `--${prefix}x:${x};--${prefix}y:${y};--${prefix}w:${width};--${prefix}h:${height};`;
}
