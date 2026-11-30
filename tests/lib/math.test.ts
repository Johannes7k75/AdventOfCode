import { describe, expect, test } from "bun:test";
import {
  gcd,
  gcdBig,
  lcm,
  lcmBig,
  mergeIntervals,
  mod,
  prod,
  range,
  sum,
} from "@/lib";

describe("math", () => {
  test("gcd and lcm for numbers and bigints", () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(-12, 18)).toBe(6);
    expect(lcm(12, 18)).toBe(36);
    expect(lcm(0, 5)).toBe(0);

    expect(gcdBig(48n, 18n)).toBe(6n);
    expect(lcmBig(21n, 6n)).toBe(42n);
  });

  test("Euclidean mod avoids negatives and -0", () => {
    expect(mod(-1, 5)).toBe(4);
    expect(mod(-5, 5)).toBe(0);
    expect(Object.is(mod(-5, 5), -0)).toBe(false);
    expect(mod(7, 5)).toBe(2);
  });

  test("sum, prod, and range", () => {
    expect(sum([1, 2, 3, 4])).toBe(10);
    expect(prod([2, 3, 4])).toBe(24);
    expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
    expect(range(5, 0, -2)).toEqual([5, 3, 1]);
  });

  test("mergeIntervals handles overlapping and adjacent intervals", () => {
    expect(
      mergeIntervals([
        [10, 12],
        [1, 3],
        [2, 6],
        [7, 9],
      ]),
    ).toEqual([
      [1, 6],
      [7, 9],
      [10, 12],
    ]);

    expect(
      mergeIntervals(
        [
          [1, 3],
          [4, 6],
          [8, 10],
        ],
        true,
      ),
    ).toEqual([
      [1, 6],
      [8, 10],
    ]);
  });
});
