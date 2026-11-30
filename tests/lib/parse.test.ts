import { describe, expect, test } from "bun:test";
import { bigints, blocks, charGrid, floats, ints, lines } from "@/lib";

describe("parse", () => {
  test("lines normalizes CRLF and strips single trailing newline", () => {
    expect(lines("a\r\nb\r\nc\n")).toEqual(["a", "b", "c"]);
    expect(lines("  spaced  \n\nlast")).toEqual(["  spaced  ", "", "last"]);
    expect(lines("")).toEqual([]);
  });

  test("blocks splits on blank lines", () => {
    expect(blocks("1\n2\n\n3\n\n\n4\n")).toEqual(["1\n2", "3", "4"]);
    expect(blocks("   ")).toEqual([]);
  });

  test("ints, bigints, and floats extract signed numbers", () => {
    expect(ints("pos=(12, -34) vel=<0, 5>")).toEqual([12, -34, 0, 5]);
    expect(ints("none")).toEqual([]);
    expect(bigints("9007199254740993 and -42")).toEqual([
      9007199254740993n,
      -42n,
    ]);
    expect(floats("x=-3.5, y=4, z=0.25")).toEqual([-3.5, 4, 0.25]);
  });

  test("charGrid creates Grid<string>", () => {
    const grid = charGrid("ab\ncd\n");
    expect(grid.width).toBe(2);
    expect(grid.height).toBe(2);
    expect(grid.at(1, 0)).toBe("b");
    expect(grid.at(0, 1)).toBe("c");
  });
});
