import { describe, expect, test } from "bun:test";
import {
  Grid,
  MinHeap,
  aStar,
  bfs,
  dijkstra,
  floodFill,
  manhattan,
  pointKey,
  vec,
  type Vec2,
} from "@/lib";

describe("MinHeap and graph algorithms", () => {
  test("MinHeap pops in ascending order", () => {
    const heap = new MinHeap<number>((a, b) => a - b);
    for (const v of [5, 1, 8, 3, 2, 7]) heap.push(v);
    expect(heap.peek()).toBe(1);
    const out: number[] = [];
    while (!heap.isEmpty) out.push(heap.pop()!);
    expect(out).toEqual([1, 2, 3, 5, 7, 8]);
  });

  test("bfs finds shortest unweighted path", () => {
    const grid = Grid.fromString(["S..#", "##.#", "...E"].join("\n"));
    const start = vec(0, 0);
    const goal = vec(3, 2);

    const res = bfs<Vec2>({
      start,
      key: (p) => pointKey(p.x, p.y),
      isGoal: (p) => p.x === goal.x && p.y === goal.y,
      neighbors: (p) =>
        grid
          .neighbors4(p.x, p.y)
          .filter((n) => n.value !== "#")
          .map((n) => vec(n.x, n.y)),
    });

    expect(res.distance).toBe(5);
    expect(res.path()).toEqual([
      vec(0, 0),
      vec(1, 0),
      vec(2, 0),
      vec(2, 1),
      vec(2, 2),
      vec(3, 2),
    ]);
  });

  test("dijkstra and aStar find minimum weighted path", () => {
    const grid = Grid.fromString(["191", "111", "991"].join("\n"));
    const start = vec(0, 0);
    const goal = vec(2, 2);

    const neighbors = (p: Vec2) =>
      grid.neighbors4(p.x, p.y).map((n) => ({
        state: vec(n.x, n.y),
        cost: Number(n.value),
      }));

    const dRes = dijkstra<Vec2>({
      start,
      key: (p) => pointKey(p.x, p.y),
      isGoal: (p) => p.x === goal.x && p.y === goal.y,
      neighbors,
    });
    expect(dRes.distance).toBe(4);

    const aRes = aStar<Vec2>({
      start,
      key: (p) => pointKey(p.x, p.y),
      isGoal: (p) => p.x === goal.x && p.y === goal.y,
      heuristic: (p) => manhattan(p, goal),
      neighbors,
    });
    expect(aRes.cost).toBe(4);
    expect(aRes.path[0]).toEqual(start);
    expect(aRes.path[aRes.path.length - 1]).toEqual(goal);
  });

  test("floodFill visits all connected cells", () => {
    const grid = Grid.fromString(["..#", ".##", "#.."].join("\n"));
    const region = floodFill<Vec2>({
      start: vec(0, 0),
      key: (p) => pointKey(p.x, p.y),
      neighbors: (p) =>
        grid
          .neighbors4(p.x, p.y)
          .filter((n) => n.value === ".")
          .map((n) => vec(n.x, n.y)),
    });
    expect(region.size).toBe(3);
  });
});
