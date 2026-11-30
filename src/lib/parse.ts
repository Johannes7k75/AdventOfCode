import { Grid } from "./grid.ts";

export function lines(input: string): string[] {
  const normalized = input.replace(/\r\n/g, "\n").replace(/\n$/, "");
  if (normalized.length === 0) return [];
  return normalized.split("\n");
}

export function blocks(input: string): string[] {
  const normalized = input.replace(/\r\n/g, "\n").trim();
  if (normalized.length === 0) return [];
  return normalized.split(/\n{2,}/);
}

export function ints(str: string): number[] {
  const matches = str.match(/-?\d+/g);
  return matches ? matches.map(Number) : [];
}

export function bigints(str: string): bigint[] {
  const matches = str.match(/-?\d+/g);
  return matches ? matches.map((m) => BigInt(m)) : [];
}

export function floats(str: string): number[] {
  const matches = str.match(/-?\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number) : [];
}

export function charGrid(input: string): Grid<string> {
  return Grid.fromString(input);
}
