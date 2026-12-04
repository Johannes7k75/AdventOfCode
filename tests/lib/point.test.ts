import { describe, expect, test } from "bun:test";
import {
  DIR4,
  DIRS4,
  DIRS8,
  Vector,
  add,
  chebyshev,
  manhattan,
  mul,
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
    expect(add(a, b)).toEqual(vec(2, -2));
    expect(add(a, b)).toMatchObject({ x: 2, y: -2 });
    expect(sub(a, b)).toEqual(vec(4, -6));
    expect(mul(a, b)).toEqual(vec(-3, -8));
    expect(mul(b, 3)).toEqual(vec(-3, 6));
    expect(scale(b, 3)).toEqual(vec(-3, 6));
    expect(manhattan(a, b)).toBe(10);
    expect(chebyshev(a, b)).toBe(6);
    expect(vecEquals(a, vec(3, -4))).toBe(true);
    expect(vecEquals(a, b)).toBe(false);
  });

  test("operator chaining on vec() and Vector", () => {
    expect(vec()).toBeInstanceOf(Vector);
    expect(vec()).toEqual(vec(0, 0));
    expect(vec({ x: 5, y: -3 })).toEqual(vec(5, -3));

    const chained = vec()
      .add(vec(2, 3))
      .mul(vec(4, -2))
      .sub(1, 4)
      .scale(2)
      .div(2, -2);
    expect(chained).toEqual(vec(7, 10));

    expect(vec(3, 4).mul(2)).toEqual(vec(6, 8));
    expect(vec(-3, 4).abs()).toEqual(vec(3, 4));
    expect(vec(3, -4).neg()).toEqual(vec(-3, 4));
    expect(vec(-1, 7).mod(vec(5, 4))).toEqual(vec(4, 3));
    expect(vec(-1, 7).mod(5)).toEqual(vec(4, 2));
    expect(vec(1.7, -2.3).floor()).toEqual(vec(1, -3));
    expect(vec(1.2, -2.7).ceil()).toEqual(vec(2, -2));
    expect(vec(1.6, -2.3).round()).toEqual(vec(2, -2));
    expect(vec(2, 3).dot(vec(4, -5))).toBe(-7);
    expect(vec(2, 3).cross(vec(4, 5))).toBe(-2);
    expect(vec(3, -4).manhattan()).toBe(7);
    expect(vec(3, -4).chebyshev()).toBe(4);
    expect(vec(3, -4).equals({ x: 3, y: -4 })).toBe(true);

    expect(DIR4.N.turnRight()).toEqual(DIR4.E);
    expect(DIR4.N.turnLeft()).toEqual(DIR4.W);
    expect(DIR4.E.reverse()).toEqual(DIR4.W);
    expect(vec(1, 2).add(DIR4.E).key()).toBe("2,2");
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

  test("pointKey round-trips for (x, y) and Vec2", () => {
    const key = pointKey(-12, 45);
    expect(key).toBe("-12,45");
    expect(pointKey(vec(-12, 45))).toBe("-12,45");
    expect(pointKey({ x: -0, y: 0 })).toBe("0,0");
    expect(parsePointKey(key)).toEqual(vec(-12, 45));
    expect(parsePointKey(key).add(vec(2, -5))).toEqual(vec(-10, 40));
  });
});
