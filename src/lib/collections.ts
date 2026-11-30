export function countBy<T, K = T>(
  items: Iterable<T>,
  keyFn: (item: T) => K = (item) => item as unknown as K,
): Map<K, number> {
  const counts = new Map<K, number>();
  for (const item of items) {
    const key = keyFn(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

export function groupBy<T, K>(
  items: Iterable<T>,
  keyFn: (item: T) => K,
): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyFn(item);
    const list = groups.get(key);
    if (list) {
      list.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
}

export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(`chunk size must be a positive integer (got ${size}).`);
  }
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function windows<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(`window size must be a positive integer (got ${size}).`);
  }
  if (size > items.length) return [];
  const result: T[][] = [];
  for (let i = 0; i <= items.length - size; i++) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export function zip<A, B>(a: readonly A[], b: readonly B[]): [A, B][] {
  const len = Math.min(a.length, b.length);
  const result: [A, B][] = new Array<[A, B]>(len);
  for (let i = 0; i < len; i++) {
    result[i] = [a[i]!, b[i]!];
  }
  return result;
}

export function transpose<T>(matrix: readonly (readonly T[])[]): T[][] {
  if (matrix.length === 0) return [];
  const cols = matrix[0]?.length ?? 0;
  const result: T[][] = Array.from({ length: cols }, () => []);
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r]!;
    for (let c = 0; c < cols; c++) {
      result[c]!.push(row[c]!);
    }
  }
  return result;
}

export function memoize<TArgs extends readonly unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
  keyFn: (...args: TArgs) => string = (...args) => JSON.stringify(args),
): (...args: TArgs) => TResult {
  const cache = new Map<string, TResult>();
  return (...args: TArgs): TResult => {
    const k = keyFn(...args);
    if (cache.has(k)) {
      return cache.get(k)!;
    }
    const result = fn(...args);
    cache.set(k, result);
    return result;
  };
}
