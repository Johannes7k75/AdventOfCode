import { describe, expect, test } from "bun:test";
import {
  DIR4,
  DIRS4,
  DIRS8,
  add,
  chebyshev,
  manhattan,
  parsePointKey,
  pointKey,
  reverseDir,
  scale,
  sub,
  turnLeft,
  turnRight,
  vec,
  vecEquals,
} from "@/lib";

describe("point", () => {
  test("vector arithmetic and distances", () => {
    const a = vec(3, -4);
    const b = vec(-1, 2);
    expect(add(a, b)).toEqual({ x: 2, y: -2 });
    expect(sub(a, b)).toEqual({ x: 4, y: -6 });
    expect(scale(b, 3)).toEqual({ x: -3, y: 6 });
    expect(manhattan(a, b)).toBe(10);
    expect(chebyshev(a, b)).toBe(6);
    expect(vecEquals(a, vec(3, -4))).toBe(true);
    expect(vecEquals(a, b)).toBe(false);
  });

  test("directions and rotations", () => {
    expect(DIRS4).toHaveLength(4);
    expect(DIRS8).toHaveLength(8);
    expect(turnRight(DIR4.N)).toEqual(DIR4.E);
    expect(turnRight(DIR4.E)).toEqual(DIR4.S);
    expect(turnLeft(DIR4.N)).toEqual(DIR4.W);
    expect(reverseDir(DIR4.E)).toEqual(DIR4.W);
    expect(Object.is(turnLeft(DIR4.W).x, -0)).toBe(false);
  });

  test("pointKey round-trips", () => {
    const key = pointKey(-12, 45);
    expect(key).toBe("-12,45");
    expect(parsePointKey(key)).toEqual({ x: -12, y: 45 });
  });
});
