import { DIRS4, DIRS8 } from "./point.ts";

export interface GridCell<T> {
  readonly x: number;
  readonly y: number;
  readonly value: T;
}

export class Grid<T> {
  readonly width: number;
  readonly height: number;
  private readonly data: T[];

  private constructor(width: number, height: number, data: T[]) {
    this.width = width;
    this.height = height;
    this.data = data;
  }

  static fromString(input: string): Grid<string> {
    const normalized = input.replace(/\r\n/g, "\n").replace(/\n$/, "");
    if (normalized.length === 0) {
      return new Grid<string>(0, 0, []);
    }
    return Grid.fromLines(normalized.split("\n"), (ch) => ch);
  }

  static fromLines<T>(
    rows: readonly string[],
    mapCell: (ch: string, x: number, y: number) => T,
  ): Grid<T> {
    const height = rows.length;
    if (height === 0) {
      return new Grid<T>(0, 0, []);
    }
    const width = rows[0]?.length ?? 0;
    const data: T[] = new Array<T>(width * height);

    for (let y = 0; y < height; y++) {
      const row = rows[y]!;
      if (row.length !== width) {
        throw new Error(
          `Inconsistent row width at line ${y}: expected ${width}, got ${row.length}.`,
        );
      }
      for (let x = 0; x < width; x++) {
        data[y * width + x] = mapCell(row[x]!, x, y);
      }
    }

    return new Grid<T>(width, height, data);
  }

  static fill<T>(
    width: number,
    height: number,
    value: T | ((x: number, y: number) => T),
  ): Grid<T> {
    const data: T[] = new Array<T>(width * height);
    const isFn = typeof value === "function";
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        data[y * width + x] = isFn
          ? (value as (x: number, y: number) => T)(x, y)
          : value;
      }
    }
    return new Grid<T>(width, height, data);
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  get(x: number, y: number): T | undefined {
    if (!this.inBounds(x, y)) return undefined;
    return this.data[y * this.width + x];
  }

  at(x: number, y: number): T {
    if (!this.inBounds(x, y)) {
      throw new RangeError(
        `Grid coordinates (${x}, ${y}) out of bounds (${this.width}x${this.height}).`,
      );
    }
    return this.data[y * this.width + x]!;
  }

  set(x: number, y: number, value: T): void {
    if (!this.inBounds(x, y)) {
      throw new RangeError(
        `Grid coordinates (${x}, ${y}) out of bounds (${this.width}x${this.height}).`,
      );
    }
    this.data[y * this.width + x] = value;
  }

  neighbors4(x: number, y: number): GridCell<T>[] {
    const result: GridCell<T>[] = [];
    for (const dir of DIRS4) {
      const nx = x + dir.x;
      const ny = y + dir.y;
      if (this.inBounds(nx, ny)) {
        result.push({ x: nx, y: ny, value: this.data[ny * this.width + nx]! });
      }
    }
    return result;
  }

  neighbors8(x: number, y: number): GridCell<T>[] {
    const result: GridCell<T>[] = [];
    for (const dir of DIRS8) {
      const nx = x + dir.x;
      const ny = y + dir.y;
      if (this.inBounds(nx, ny)) {
        result.push({ x: nx, y: ny, value: this.data[ny * this.width + nx]! });
      }
    }
    return result;
  }

  find(
    predicate: (value: T, x: number, y: number) => boolean,
  ): GridCell<T> | undefined {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const value = this.data[y * this.width + x]!;
        if (predicate(value, x, y)) {
          return { x, y, value };
        }
      }
    }
    return undefined;
  }

  findAll(
    predicate: (value: T, x: number, y: number) => boolean,
  ): GridCell<T>[] {
    const matches: GridCell<T>[] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const value = this.data[y * this.width + x]!;
        if (predicate(value, x, y)) {
          matches.push({ x, y, value });
        }
      }
    }
    return matches;
  }

  count(predicate: (value: T, x: number, y: number) => boolean): number {
    let total = 0;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (predicate(this.data[y * this.width + x]!, x, y)) {
          total++;
        }
      }
    }
    return total;
  }

  map<U>(fn: (value: T, x: number, y: number) => U): Grid<U> {
    const nextData: U[] = new Array<U>(this.data.length);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const idx = y * this.width + x;
        nextData[idx] = fn(this.data[idx]!, x, y);
      }
    }
    return new Grid<U>(this.width, this.height, nextData);
  }

  clone(): Grid<T> {
    return new Grid<T>(this.width, this.height, [...this.data]);
  }

  *entries(): Generator<GridCell<T>> {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        yield { x, y, value: this.data[y * this.width + x]! };
      }
    }
  }

  toString(formatCell: (value: T) => string = (v) => String(v)): string {
    const rows: string[] = [];
    for (let y = 0; y < this.height; y++) {
      let row = "";
      for (let x = 0; x < this.width; x++) {
        row += formatCell(this.data[y * this.width + x]!);
      }
      rows.push(row);
    }
    return rows.join("\n");
  }
}
