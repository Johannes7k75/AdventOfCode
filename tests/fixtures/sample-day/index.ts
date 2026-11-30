import { bfs, charGrid, dijkstra, pointKey, type GridCell } from "@/lib";

export const title = "Calibration Maze (Sample)";

export function parse(input: string) {
  return charGrid(input);
}

export function part1(grid: ReturnType<typeof parse>) {
  const start = grid.find((ch) => ch === "S");
  const goal = grid.find((ch) => ch === "E");
  if (!start || !goal) {
    throw new Error("Grid must contain S and E.");
  }

  const result = bfs<GridCell<string>>({
    start,
    key: (cell) => pointKey(cell.x, cell.y),
    isGoal: (cell) => cell.x === goal.x && cell.y === goal.y,
    neighbors: (cell) =>
      grid.neighbors4(cell.x, cell.y).filter((n) => n.value !== "#"),
  });

  return result.distance;
}

export function part2(grid: ReturnType<typeof parse>) {
  const start = grid.find((ch) => ch === "S");
  const goal = grid.find((ch) => ch === "E");
  if (!start || !goal) {
    throw new Error("Grid must contain S and E.");
  }

  const result = dijkstra<GridCell<string>>({
    start,
    key: (cell) => pointKey(cell.x, cell.y),
    isGoal: (cell) => cell.x === goal.x && cell.y === goal.y,
    neighbors: (cell) =>
      grid
        .neighbors4(cell.x, cell.y)
        .filter((n) => n.value !== "#")
        .map((n) => {
          const penalty = n.value >= "1" && n.value <= "9" ? Number(n.value) : 0;
          return { state: n, cost: 1 + penalty };
        }),
  });

  return result.distance;
}

export const expected = {
  part1: 7,
  part2: 11,
};
