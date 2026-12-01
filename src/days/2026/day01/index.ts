import { lines } from "@/lib";

export const title = "Day 01";

export function parse(input: string) {
  const ids = new Map<number, number>();
  for (const line of lines(input)) {
    const id = Number.parseInt(line, 10);
    ids.set(id, (ids.get(id) ?? 0) + 1);
  }

  return ids;
}

export function part1(data: ReturnType<typeof parse>) {
  const top3: [number, number, number] = [-1, -1, -1];

  for (const [id, count] of data) {
    if (count > (data.get(top3[0]) ?? -Infinity)) {
      top3[2] = top3[1];
      top3[1] = top3[0];
      top3[0] = id;
    } else if (count > (data.get(top3[1]) ?? -Infinity)) {
      top3[2] = top3[1];
      top3[1] = id;
    } else if (count > (data.get(top3[2]) ?? -Infinity)) {
      top3[2] = id;
    }
  }

  return top3.reduce((pre, cur) => pre * cur, 1);
}

export function part2(data: ReturnType<typeof parse>) {
  const bottom3: [number, number, number] = [-1, -1, -1];

  for (const [id, count] of data) {
    if (count < (data.get(bottom3[0]) ?? Infinity)) {
      bottom3[2] = bottom3[1];
      bottom3[1] = bottom3[0];
      bottom3[0] = id;
    } else if (count < (data.get(bottom3[1]) ?? Infinity)) {
      bottom3[2] = bottom3[1];
      bottom3[1] = id;
    } else if (count < (data.get(bottom3[2]) ?? Infinity)) {
      bottom3[2] = id;
    }
  }

  return bottom3.reduce((pre, cur) => pre * cur, 1);
}

export const expected = {
  part1: 64195560,
  part2: 294123312
}
