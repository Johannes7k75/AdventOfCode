export const title = "Day 02";

const COLOR_CYCLE = "roygbv"

type Color = "r"|"o"|"y"|"g"|"b"|"v"

export function parse(input: string) {
  return input.trim().split("") as Color[];
}

function stepsToColor(totalSteps: number, color: Color): number {
  const currentIndex = totalSteps % COLOR_CYCLE.length
  let steps = 0;
  const targetIndex = COLOR_CYCLE.indexOf(color)
  if (targetIndex <= currentIndex) {
    steps = (COLOR_CYCLE.length - currentIndex)+targetIndex
  } else {
    steps = targetIndex-currentIndex
  }

  return steps
}

export function part1(data: ReturnType<typeof parse>) {
  let steps = 0

  for (const targetColor of data) {
    steps += stepsToColor(steps, targetColor)
  }

  return steps;
}

export function part2(data: ReturnType<typeof parse>) {
  let totalSteps = 0
  const colorCounts: Partial<Record<Color, number>> = {}
  for (const color of data) {
    colorCounts[color] = (colorCounts[color]??0)+1
  }

  const visitOrder = [COLOR_CYCLE[0], ...COLOR_CYCLE.split("").slice(1).reverse()] as Color[]
  for (const color of visitOrder) {
    const count = colorCounts[color]
    if (!count || count <= 0) continue
    totalSteps += (count-1) * COLOR_CYCLE.length + stepsToColor(totalSteps, color)
  }

  return totalSteps;
}

export const expected = {
  part1: 3790,
  part2: 6409
}
