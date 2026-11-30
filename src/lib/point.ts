export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export function vec(x: number, y: number): Vec2 {
  return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y };
}

export function add(a: Vec2, b: Vec2): Vec2 {
  return vec(a.x + b.x, a.y + b.y);
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return vec(a.x - b.x, a.y - b.y);
}

export function scale(v: Vec2, k: number): Vec2 {
  return vec(v.x * k, v.y * k);
}

export function manhattan(a: Vec2, b: Vec2): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function chebyshev(a: Vec2, b: Vec2): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function vecEquals(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y;
}

export const DIR4 = {
  N: vec(0, -1),
  E: vec(1, 0),
  S: vec(0, 1),
  W: vec(-1, 0),
} as const;

export const DIRS4: readonly Vec2[] = [DIR4.N, DIR4.E, DIR4.S, DIR4.W];

export const DIR8 = {
  N: vec(0, -1),
  NE: vec(1, -1),
  E: vec(1, 0),
  SE: vec(1, 1),
  S: vec(0, 1),
  SW: vec(-1, 1),
  W: vec(-1, 0),
  NW: vec(-1, -1),
} as const;

export const DIRS8: readonly Vec2[] = [
  DIR8.N,
  DIR8.NE,
  DIR8.E,
  DIR8.SE,
  DIR8.S,
  DIR8.SW,
  DIR8.W,
  DIR8.NW,
];

/** Rotates a screen-space direction vector 90 degrees counter-clockwise (y points down). */
export function turnLeft(dir: Vec2): Vec2 {
  return vec(dir.y, -dir.x);
}

/** Rotates a screen-space direction vector 90 degrees clockwise (y points down). */
export function turnRight(dir: Vec2): Vec2 {
  return vec(-dir.y, dir.x);
}

export function reverseDir(dir: Vec2): Vec2 {
  return vec(-dir.x, -dir.y);
}

export function pointKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function parsePointKey(key: string): Vec2 {
  const comma = key.indexOf(",");
  if (comma === -1) {
    throw new Error(`Invalid point key: ${key}`);
  }
  return vec(Number(key.slice(0, comma)), Number(key.slice(comma + 1)));
}
