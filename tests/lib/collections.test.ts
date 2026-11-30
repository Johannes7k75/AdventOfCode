import { describe, expect, test } from "bun:test";
import {
  chunk,
  countBy,
  groupBy,
  memoize,
  transpose,
  windows,
  zip,
} from "@/lib";

describe("collections", () => {
  test("countBy and groupBy", () => {
    const counts = countBy(["a", "b", "a", "c", "a"]);
    expect(counts.get("a")).toBe(3);
    expect(counts.get("b")).toBe(1);

    const groups = groupBy(["ant", "bat", "ape"], (w) => w[0]!);
    expect(groups.get("a")).toEqual(["ant", "ape"]);
    expect(groups.get("b")).toEqual(["bat"]);
  });

  test("chunk, windows, zip, transpose", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(windows([1, 2, 3, 4], 3)).toEqual([
      [1, 2, 3],
      [2, 3, 4],
    ]);
    expect(windows([1, 2], 3)).toEqual([]);
    expect(zip([1, 2, 3], ["a", "b"])).toEqual([
      [1, "a"],
      [2, "b"],
    ]);
    expect(
      transpose([
        [1, 2, 3],
        [4, 5, 6],
      ]),
    ).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  test("memoize caches calls", () => {
    let calls = 0;
    const fn = memoize((n: number) => {
      calls++;
      return n * n;
    });
    expect(fn(4)).toBe(16);
    expect(fn(4)).toBe(16);
    expect(fn(5)).toBe(25);
    expect(calls).toBe(2);
  });
});
