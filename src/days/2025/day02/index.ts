import { lines } from "@/lib";

export const title = "Day 02";

export function parse(input: string) {
  return lines(input.replaceAll("\n", ""))[0]!
    .split(",")
    .map((r) => r.split("-").map((x) => Number.parseInt(x, 10)) as [number, number]);
}

function digitCount(n: number): number {
  return n < 10 ? 1 : Math.floor(Math.log10(n)) + 1;
}

function repeatMultiplier(digits: number, patternLen: number): number {
  const step = 10 ** patternLen;
  let mul = 0;
  for (let i = 0; i < digits / patternLen; i++) {
    mul = mul * step + 1;
  }
  return mul;
}

export function part1(data: ReturnType<typeof parse>) {
  let total = 0;

  for (const [lo, hi] of data) {
    const minDigits = digitCount(lo);
    const maxDigits = digitCount(hi);

    for (let d = minDigits; d <= maxDigits; d++) {
      if (d % 2 !== 0) continue;
      const k = d / 2;
      const mul = 10 ** k + 1;
      const pLow = Math.max(10 ** (k - 1), Math.ceil(lo / mul));
      const pHigh = Math.min(10 ** k - 1, Math.floor(hi / mul));
      if (pLow > pHigh) continue;

      const count = pHigh - pLow + 1;
      total += mul * ((pLow + pHigh) * count) / 2;
    }
  }

  return total;
}

export function part2(data: ReturnType<typeof parse>) {
  let total = 0;

  for (const [lo, hi] of data) {
    const minDigits = Math.max(2, digitCount(lo));
    const maxDigits = digitCount(hi);
    const seen = new Set<number>();

    for (let d = minDigits; d <= maxDigits; d++) {
      for (let k = 1; k <= d / 2; k++) {
        if (d % k !== 0) continue;
        const mul = repeatMultiplier(d, k);
        const pLow = Math.max(10 ** (k - 1), Math.ceil(lo / mul));
        const pHigh = Math.min(10 ** k - 1, Math.floor(hi / mul));

        for (let p = pLow; p <= pHigh; p++) {
          seen.add(p * mul);
        }
      }
    }

    for (const id of seen) {
      total += id;
    }
  }

  return total;
}

export const expected = {
  part1: 29818212493,
  part2: 37432260594,
};
