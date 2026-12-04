export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export class Vector implements Vec2 {
  readonly x: number;
  readonly y: number;

  constructor(x = 0, y = 0) {
    this.x = x === 0 ? 0 : x;
    this.y = y === 0 ? 0 : y;
  }

  add(other: Vec2): Vector;
  add(dx: number, dy: number): Vector;
  add(otherOrDx: Vec2 | number, dy?: number): Vector {
    if (typeof otherOrDx === "number") {
      return new Vector(this.x + otherOrDx, this.y + (dy ?? 0));
    }
    return new Vector(this.x + otherOrDx.x, this.y + otherOrDx.y);
  }

  sub(other: Vec2): Vector;
  sub(dx: number, dy: number): Vector;
  sub(otherOrDx: Vec2 | number, dy?: number): Vector {
    if (typeof otherOrDx === "number") {
      return new Vector(this.x - otherOrDx, this.y - (dy ?? 0));
    }
    return new Vector(this.x - otherOrDx.x, this.y - otherOrDx.y);
  }

  mul(other: Vec2): Vector;
  mul(k: number): Vector;
  mul(kx: number, ky: number): Vector;
  mul(otherOrK: Vec2 | number, ky?: number): Vector {
    if (typeof otherOrK === "number") {
      return new Vector(this.x * otherOrK, this.y * (ky ?? otherOrK));
    }
    return new Vector(this.x * otherOrK.x, this.y * otherOrK.y);
  }

  div(other: Vec2): Vector;
  div(k: number): Vector;
  div(kx: number, ky: number): Vector;
  div(otherOrK: Vec2 | number, ky?: number): Vector {
    if (typeof otherOrK === "number") {
      return new Vector(this.x / otherOrK, this.y / (ky ?? otherOrK));
    }
    return new Vector(this.x / otherOrK.x, this.y / otherOrK.y);
  }

  scale(k: number): Vector {
    return this.mul(k);
  }

  neg(): Vector {
    return new Vector(-this.x, -this.y);
  }

  abs(): Vector {
    return new Vector(Math.abs(this.x), Math.abs(this.y));
  }

  floor(): Vector {
    return new Vector(Math.floor(this.x), Math.floor(this.y));
  }

  ceil(): Vector {
    return new Vector(Math.ceil(this.x), Math.ceil(this.y));
  }

  round(): Vector {
    return new Vector(Math.round(this.x), Math.round(this.y));
  }

  mod(other: Vec2): Vector;
  mod(m: number): Vector;
  mod(mx: number, my: number): Vector;
  mod(otherOrM: Vec2 | number, my?: number): Vector {
    if (typeof otherOrM === "number") {
      const modY = my ?? otherOrM;
      return new Vector(
        ((this.x % otherOrM) + otherOrM) % otherOrM,
        ((this.y % modY) + modY) % modY,
      );
    }
    return new Vector(
      ((this.x % otherOrM.x) + otherOrM.x) % otherOrM.x,
      ((this.y % otherOrM.y) + otherOrM.y) % otherOrM.y,
    );
  }

  dot(other: Vec2): number {
    return this.x * other.x + this.y * other.y;
  }

  cross(other: Vec2): number {
    return this.x * other.y - this.y * other.x;
  }

  manhattan(other: Vec2 = ZERO): number {
    return Math.abs(this.x - other.x) + Math.abs(this.y - other.y);
  }

  chebyshev(other: Vec2 = ZERO): number {
    return Math.max(Math.abs(this.x - other.x), Math.abs(this.y - other.y));
  }

  equals(other: Vec2): boolean {
    return this.x === other.x && this.y === other.y;
  }

  /** Rotates a screen-space direction vector 90 degrees counter-clockwise (y points down). */
  turnLeft(): Vector {
    return new Vector(this.y, -this.x);
  }

  /** Rotates a screen-space direction vector 90 degrees clockwise (y points down). */
  turnRight(): Vector {
    return new Vector(-this.y, this.x);
  }

  reverse(): Vector {
    return this.neg();
  }

  key(): string {
    return pointKey(this);
  }

  clone(): Vector {
    return new Vector(this.x, this.y);
  }
}

const ZERO = new Vector(0, 0);

export function vec(): Vector;
export function vec(point: Vec2): Vector;
export function vec(x: number, y: number): Vector;
export function vec(xOrPoint: number | Vec2 = 0, y = 0): Vector {
  if (typeof xOrPoint === "number") {
    return new Vector(xOrPoint, y);
  }
  return new Vector(xOrPoint.x, xOrPoint.y);
}

export function add(a: Vec2, b: Vec2): Vector {
  return vec(a.x + b.x, a.y + b.y);
}

export function sub(a: Vec2, b: Vec2): Vector {
  return vec(a.x - b.x, a.y - b.y);
}

export function mul(a: Vec2, b: Vec2 | number): Vector {
  return typeof b === "number"
    ? vec(a.x * b, a.y * b)
    : vec(a.x * b.x, a.y * b.y);
}

export function scale(v: Vec2, k: number): Vector {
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

export const DIRS4: readonly Vector[] = [DIR4.N, DIR4.E, DIR4.S, DIR4.W];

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

export const DIRS8: readonly Vector[] = [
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
export function turnLeft(dir: Vec2): Vector {
  return vec(dir.y, -dir.x);
}

/** Rotates a screen-space direction vector 90 degrees clockwise (y points down). */
export function turnRight(dir: Vec2): Vector {
  return vec(-dir.y, dir.x);
}

export function reverseDir(dir: Vec2): Vector {
  return vec(-dir.x, -dir.y);
}

export function pointKey(point: Vec2): string;
export function pointKey(x: number, y: number): string;
export function pointKey(xOrPoint: number | Vec2, y?: number): string {
  if (typeof xOrPoint === "number") {
    const nx = xOrPoint === 0 ? 0 : xOrPoint;
    const ny = y === 0 ? 0 : y!;
    return `${nx},${ny}`;
  }
  const nx = xOrPoint.x === 0 ? 0 : xOrPoint.x;
  const ny = xOrPoint.y === 0 ? 0 : xOrPoint.y;
  return `${nx},${ny}`;
}

export function parsePointKey(key: string): Vector {
  const comma = key.indexOf(",");
  if (comma === -1) {
    throw new Error(`Invalid point key: ${key}`);
  }
  return vec(Number(key.slice(0, comma)), Number(key.slice(comma + 1)));
}
