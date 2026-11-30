import { describe, expect, test } from "bun:test";
import { Grid } from "@/lib";

describe("Grid", () => {
  test("construction, bounds, get/at/set", () => {
    const g = Grid.fromString("abc\ndef");
    expect(g.width).toBe(3);
    expect(g.height).toBe(2);
    expect(g.inBounds(2, 1)).toBe(true);
    expect(g.inBounds(3, 0)).toBe(false);
    expect(g.get(-1, 0)).toBeUndefined();
    expect(g.at(1, 1)).toBe("e");
    expect(() => g.at(5, 0)).toThrow(RangeError);

    g.set(1, 1, "X");
    expect(g.toString()).toBe("abc\ndXf");
  });

  test("neighbors4 and neighbors8", () => {
    const g = Grid.fill(3, 3, (x, y) => y * 3 + x);
    expect(g.neighbors4(0, 0).map((c) => c.value)).toEqual([1, 3]);
    expect(g.neighbors8(1, 1)).toHaveLength(8);
    expect(g.neighbors8(0, 0).map((c) => c.value)).toEqual([1, 4, 3]);
  });

  test("find, findAll, count, map, clone, entries", () => {
    const g = Grid.fromLines(["#.", ".#"], (ch) => ch);
    expect(g.find((v) => v === "#")).toEqual({ x: 0, y: 0, value: "#" });
    expect(g.findAll((v) => v === "#")).toHaveLength(2);
    expect(g.count((v) => v === ".")).toBe(2);

    const cloned = g.clone();
    cloned.set(0, 0, ".");
    expect(g.at(0, 0)).toBe("#");

    const mapped = g.map((v) => (v === "#" ? 1 : 0));
    expect([...mapped.entries()].map((e) => e.value)).toEqual([1, 0, 0, 1]);
  });
});
