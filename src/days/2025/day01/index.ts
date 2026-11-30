import { lines, mod } from "@/lib";

export const title = "Day 01";

export function parse(input: string) {
  return lines(input).map((line) => {
    return (
      Number.parseInt(line.slice(1), 10) * (line.slice(0, 1) === "L" ? -1 : 1)
    );
  });
}

export function part1(data: ReturnType<typeof parse>) {
  let dial = 50;
  let zeroPos = 0;

  for (const turn of data) {
    dial = mod(dial + turn, 100);
    if (dial === 0) zeroPos++;
  }
  return zeroPos;
}

export function part2(data: ReturnType<typeof parse>) {
  let dial = 50;
  let zeroPos = 0;

  for (const turn of data) {
    const preTurn = dial;
    const absTurn = Math.abs(turn);

    if (absTurn < 100) {
      const turned = dial + turn;
      if ((preTurn !== 0 && turned <= 0) || turned >= 100) zeroPos++;
      dial = mod(turned, 100);
    } else {
      const turns = turn < 0 ? Math.ceil(turn/100) : Math.floor(turn / 100);
      const summedTurns = turn - (turns * 100);
      const turned = dial + summedTurns

      zeroPos += Math.abs(turns)
      if ((preTurn !== 0 && turned <= 0) || turned >= 100) zeroPos++;

      dial = mod(turned, 100);
    }
  }
  return zeroPos;
}

export const expected = {
  part1: 1064,
  part2: 6122,
};
