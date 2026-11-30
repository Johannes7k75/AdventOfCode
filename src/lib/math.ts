export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a / gcd(a, b)) * b);
}

export function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcmBig(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const prodVal = (a / gcdBig(a, b)) * b;
  return prodVal < 0n ? -prodVal : prodVal;
}

/** Euclidean non-negative modulo (avoids -0 and negative remainders). */
export function mod(n: number, m: number): number {
  const r = ((n % m) + m) % m;
  return r === 0 ? 0 : r;
}

export function sum(values: Iterable<number>): number {
  let total = 0;
  for (const v of values) total += v;
  return total;
}

export function prod(values: Iterable<number>): number {
  let total = 1;
  for (const v of values) total *= v;
  return total;
}

export function range(start: number, end: number, step = start <= end ? 1 : -1): number[] {
  if (step === 0) {
    throw new RangeError("range step must not be 0.");
  }
  const result: number[] = [];
  if (step > 0) {
    for (let i = start; i < end; i += step) result.push(i);
  } else {
    for (let i = start; i > end; i += step) result.push(i);
  }
  return result;
}

export type Interval = readonly [start: number, end: number];

/**
 * Merges overlapping intervals. When `adjacentMerge` is true, contiguous integer
 * intervals (e.g. [1, 3] and [4, 6]) are merged into [1, 6].
 */
export function mergeIntervals(
  intervals: readonly Interval[],
  adjacentMerge = false,
): [number, number][] {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map(([s, e]): [number, number] => (s <= e ? [s, e] : [e, s]))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged: [number, number][] = [sorted[0]!];
  const gap = adjacentMerge ? 1 : 0;

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i]!;
    const last = merged[merged.length - 1]!;
    if (start <= last[1] + gap) {
      if (end > last[1]) last[1] = end;
    } else {
      merged.push([start, end]);
    }
  }

  return merged;
}
