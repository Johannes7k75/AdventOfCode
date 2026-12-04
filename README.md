# Advent of Code (Multi-Year) — TypeScript & Bun

A lightweight, zero-runtime-dependency Advent of Code framework built for **Bun** and **TypeScript**, supporting any year (`2015`–`2026+`).

## Setup

1. Install dev dependencies (`typescript` and `@types/bun`):
   ```bash
   bun install
   ```
2. *(Optional, for auto-fetching puzzle inputs)* Copy `.env.example` to `.env` and fill in your `AOC_SESSION` cookie (and optionally change `AOC_YEAR`):
   ```bash
   cp .env.example .env
   ```

## Directory Layout

Solutions and inputs are organized by year:
```
src/days/<year>/dayXX/index.ts
src/days/<year>/dayXX/dayXX.test.ts
src/days/<year>/dayXX/test.yml       # example inputs & expected outputs
inputs/<year>/dayXX/input.txt        # gitignored (except 2026/day00 sample)
```

## Daily Workflow

You can target the default year (`AOC_YEAR` in `.env`, defaults to `2026`), or specify any older year using `YYYY/day` or `--year YYYY` (`-y YYYY`):

```bash
# 1. Scaffold a day (creates src/days/<year>/dayXX/{index.ts,dayXX.test.ts,test.yml}, and auto-fetches if AOC_SESSION is set)
just new 1 --title "Puzzle Title"
just new 2024/1 --title "Historian Hysteria"
just new 1 --year 2023

# 2. Start watch mode for instant red/green feedback on save
just watch 2024/day01

# 3. Run against example.txt or your real input
just example 2024/1
just solve 2024/1

# 4. Run all days for a year or across all years
just solve                  # all days in default year
just solve --year 2024      # all days in 2024
just solve --year all       # every solved day across all years

# 5. Benchmark timings (median / p95)
just bench 2024/1 --runs 50
just bench --year all

# 6. Filter tests by year or day, or run everything
just test 2024
just check                  # tsc --noEmit + full bun test suite
```

> All `just` commands also work via `bun run <script>` (e.g. `bun run solve 2024/1`, `bun run watch 2024/day01`).

## Writing a Day (`src/days/<year>/dayXX/index.ts`)

Each day exports plain functions (`parse`, `part1`, `part2`) and optional metadata (`title`, `expected`, `shareParsed`):

```ts
import { ints, lines } from "@/lib";

export const title = "Example Puzzle";

export function parse(input: string) {
  return lines(input).map(ints);
}

export function part1(data: ReturnType<typeof parse>) {
  return data.length;
}

export function part2(data: ReturnType<typeof parse>) {
  return data.flat().length;
}

export const expected = {
  part1: 123,
  part2: 456,
};
```

And `src/days/<year>/dayXX/dayXX.test.ts` pins its year explicitly and automatically loads `src/days/<year>/dayXX/test.yml`:

```ts
import { testDay } from "@/framework/test-harness";
import * as day01 from "./index";

testDay(1, day01, {
  year: 2024,
});
```

Declare test cases (inputs and expected outputs) together in `src/days/<year>/dayXX/test.yml`:

```yaml
tests:
  - name: example
    part1: 10
    part2: 20
    data: |
      1 2 3
      4 5 6
  - part2: 1
    data: |
      #...#
      .....
      #...#

# Optional: expected answers for inputs/<year>/dayXX/input.txt
expected:
  part1: 123
  part2: 456
```

Each entry in `tests` supports `data` (inline text), `file` (filename under `inputs/<year>/dayXX/`), optional `name`, `part1`, and `part2`. You can also pass `file: "custom.yml"` (or `file: false` to disable auto-loading) and inline `examples` directly to `testDay(...)`.

By default, `parse(input)` runs freshly before `part1` and before `part2` so in-place mutations in Part 1 never leak into Part 2. Set `export const shareParsed = true;` if parsing is expensive and read-only.

## Included Helpers (`@/lib`)

- **Parsing**: `lines`, `blocks`, `ints`, `bigints`, `floats`, `charGrid`
- **Geometry**: `Vec2`, `vec`, `add`, `sub`, `scale`, `manhattan`, `chebyshev`, `DIR4`, `DIR8`, `turnLeft`, `turnRight`, `reverseDir`, `pointKey`, `parsePointKey`
- **Grid**: `Grid<T>` (`fromString`, `fromLines`, `fill`, `inBounds`, `get`, `at`, `set`, `neighbors4`, `neighbors8`, `find`, `findAll`, `count`, `map`, `clone`, `entries`, `toString`)
- **Graphs & Queues**: `MinHeap<T>`, `bfs`, `dijkstra`, `aStar`, `floodFill`, `reconstructPath`
- **Math**: `gcd`, `lcm`, `gcdBig`, `lcmBig`, `mod`, `sum`, `prod`, `range`, `mergeIntervals`
- **Collections**: `countBy`, `groupBy`, `chunk`, `windows`, `zip`, `transpose`, `memoize`
