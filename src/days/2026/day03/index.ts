import { add, charGrid, createDebug, lines, pointKey, vec, Vector, type Vec2 } from "@/lib";
import { styleText } from "util";

export const title = "Day 03";

export function parse(input: string) {
  return charGrid(input);
}

const MARKED = "#";
const NOT_MARKED = ".";

const dbg = createDebug();

function getCornersRotated(p1: Vec2, dx: number, dy: number) {
  return [
    p1,
    add(p1, vec(dx, dy)),
    add(p1, vec(dx - dy, dy + dx)),
    add(p1, vec(-dy, +dx)),
  ];
}

function getCorners(p1: Vec2, size: number) {
  const corners: Vec2[] = [
    vec(0, 0),
    vec(size, 0),
    vec(0, size),
    vec(size, size),
  ];

  return corners.map((p2) => add(p1, p2));
}

function isSquare(grid: ReturnType<typeof parse>, start: Vec2, size: number) {
  if (!grid.inBounds(start.x + size, start.y + size)) return false;

  for (const { x, y } of getCorners(start, size)) {
    if (grid.at(x, y) !== MARKED) return false;
  }

  return true;
}

function isRotatedSquare(
  grid: ReturnType<typeof parse>,
  start: Vec2,
  dx: number,
  dy: number,
) {
  const corners = getCornersRotated(start, dx, dy);

  for (const { x, y } of corners) {
    if (!grid.inBounds(x, y)) return false;
    if (grid.at(x, y) !== MARKED) return false;
  }

  dbg.whenDebug(() => {
    const drawGrid = grid.clone();
    for (const { x, y } of corners) {
      drawGrid.set(x, y, styleText(["bold", "bgBlueBright"], grid.at(x, y)));
    }
    // dbg.log(drawGrid.toString());
  });

  return true;
}

function drawMarkedCorners(
  grid: ReturnType<typeof parse>,
  start: Vec2,
  size: number,
) {
  const corners = getCorners(start, size);
  const drawGrid = grid.clone();
  for (const { x, y } of corners) {
    drawGrid.set(x, y, styleText("bold", grid.at(x, y)));
  }

  console.log(drawGrid.toString());
}

export function part1(data: ReturnType<typeof parse>) {
  let squares = 0;

  for (let y = 0; y < data.height; y++) {
    for (let x = 0; x < data.width; x++) {
      for (let x2 = x; x2 < data.width; x2++) {
        const size = x2 - x + 1;
        if (isSquare(data, vec(x, y), size)) {
          squares++;
        }
      }
    }
  }

  return squares;
}

export function part2(data: ReturnType<typeof parse>) {
  let squares = 0;

  dbg.whenDebug((ctx) => {
    ctx.maxCells = data.height * data.width;
    dbg.log(data.width, data.height);
  });

  for (let y = 0; y < data.height - 1; y++) {
    for (let x = 0; x < data.width - 1; x++) {
      if (data.at(x, y) !== MARKED) continue;
      const start = vec(x, y);

      for (let dx = 1; dx < data.width - start.x; dx++) {
        for (let dy = 0; dy < data.height - start.y; dy++) {
          if (isRotatedSquare(data, start, dx, dy)) {
            squares++;
          }
        }
      }
    }
  }

  return squares;
}

export const expected = {
  part1: 300,
  part2: 1219,
};
