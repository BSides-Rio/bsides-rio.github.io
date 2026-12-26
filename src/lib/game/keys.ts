export type Direction = -1 | 0 | 1;

const LEFT = ['arrowleft', 'a'];
const RIGHT = ['arrowright', 'd'];

export function steer(key: string): Direction {
  const pressed = key.toLowerCase();
  if (LEFT.includes(pressed)) return -1;
  if (RIGHT.includes(pressed)) return 1;
  return 0;
}

export const release = (direction: Direction, key: string): Direction =>
  steer(key) === direction ? 0 : direction;
