import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { benchmarkDay, runDay } from "@/framework/bench";
import type { LoadedDay } from "@/framework/types";
import * as sampleDay from "../fixtures/sample-day/index";

const fixtureDir = join(import.meta.dir, "..", "fixtures", "sample-day");

describe("Sample Day Fixture — Calibration Maze", () => {
  test("solves example input", async () => {
    const raw = (await Bun.file(join(fixtureDir, "example.txt")).text()).trimEnd();
    const parsed = sampleDay.parse(raw);
    expect(sampleDay.part1(parsed)).toBe(4);
    expect(sampleDay.part2(parsed)).toBe(10);
  });

  test("solves full input and benchmarks via runDay/benchmarkDay", async () => {
    const raw = (await Bun.file(join(fixtureDir, "input.txt")).text()).trimEnd();
    const loaded: LoadedDay<ReturnType<typeof sampleDay.parse>> = {
      year: 2026,
      day: 1,
      title: sampleDay.title,
      module: sampleDay,
    };

    const res = runDay(loaded, raw, { checkExpected: true });
    expect(res.part1?.answer).toBe(7);
    expect(res.part1?.matched).toBe(true);
    expect(res.part2?.answer).toBe(11);
    expect(res.part2?.matched).toBe(true);

    const bench = benchmarkDay(loaded, raw, { runs: 5, warmup: 1 });
    expect(bench.parse.runs).toBe(5);
    expect(bench.part1?.runs).toBe(5);
    expect(bench.part2?.runs).toBe(5);
  });
});
