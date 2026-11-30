import { lines, range } from "@/lib";

export const title = "Day 03";

export function parse(input: string) {
  return lines(input).map(x=>x.split("").map((x)=>Number.parseInt(x,10)));
}

export function part1(data: ReturnType<typeof parse>) {
  let sum = 0
  for (const bank of data) {
    let fir=0;
    for (let i = 0; i < bank.length-1; i++) {
      if (bank[fir] === 9)  break
      if (bank[fir]! < bank[i]!) fir = i
    }

    let sec=fir+1
    for (let i = sec; i < bank.length; i++) {
      if (bank[sec] === 9) break
      if (bank[sec]! < bank[i]!) sec = i
    }


    sum += bank[fir]!*10+bank[sec]!
  }

  return sum;
}

export function part2(data: ReturnType<typeof parse>) {
  const batteries = 12;
  let sum = 0;

  for (const bank of data) {
    let start = 0;
    for (const pick of range(batteries-1, -1, -1)) {
      const furthestIdx = bank.length - pick

      let bestIdx = start!
      for (let i = start; i < furthestIdx; i++) {
        if (bank[bestIdx] === 9) break;
        if (bank[i]! > bank[bestIdx]!) bestIdx = i
      }

      start = bestIdx + 1;

      sum += bank[bestIdx]!*Math.pow(10, pick)
    }
  }

  return sum;
}


export const expected = {
  part1: 17155,
  part2: 169685670469164
}
