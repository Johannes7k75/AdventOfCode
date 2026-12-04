import { afterEach, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fetchDayInput } from "@/framework/aoc-client";
import { benchmarkDay, computeBenchMetric, runDay } from "@/framework/bench";
import { parseDayTarget, scaffoldDay } from "@/framework/cli";
import {
  formatDay,
  getDefaultYear,
  normalizeInput,
  readInput,
  validateYear,
} from "@/framework/io";
import { discoverDays } from "@/framework/registry";
import { renderTable, stripAnsi } from "@/framework/table";
import {
  buildBunTestCommand,
  parsePartsFlag,
  resolveTestTarget,
} from "@/framework/test-cli";
import {
  loadYamlTestFileSync,
  parseYamlTestSpec,
  resolveDayTestYamlPath,
} from "@/framework/test-harness";
import type { LoadedDay } from "@/framework/types";

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "aoc2026-test-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true });
  }
});

describe("framework", () => {
  test("formatDay, validateYear, and normalizeInput", () => {
    expect(() => formatDay(0)).toThrow(RangeError);
    expect(formatDay(1)).toBe("01");
    expect(formatDay(25)).toBe("25");
    expect(() => formatDay(26)).toThrow(RangeError);

    expect(validateYear(2015)).toBe(2015);
    expect(validateYear(2026)).toBe(2026);
    expect(() => validateYear(2014)).toThrow(RangeError);

    expect(normalizeInput("  12\r\n34 \r\n")).toBe("  12\n34 ");
  });

  test("parseDayTarget supports day numbers, YYYY/day, and detects conflicts", () => {
    expect(parseDayTarget("1")).toEqual({ year: getDefaultYear(), day: 1 });
    expect(parseDayTarget("1", 2023)).toEqual({ year: 2023, day: 1 });
    expect(parseDayTarget("2024/05")).toEqual({ year: 2024, day: 5 });
    expect(parseDayTarget("2019-12", 2019)).toEqual({ year: 2019, day: 12 });
    expect(() => parseDayTarget("2024/1", 2023)).toThrow("Conflicting years");
  });

  test("test-cli resolves day target shorthands and --part filters", () => {
    expect(parsePartsFlag("1")).toEqual([1]);
    expect(parsePartsFlag("2")).toEqual([2]);
    expect(parsePartsFlag("2,1")).toEqual([1, 2]);
    expect(parsePartsFlag("1, 2")).toEqual([1, 2]);
    expect(() => parsePartsFlag("")).toThrow("Missing value");
    expect(() => parsePartsFlag("3")).toThrow("Invalid part");
    expect(() => parsePartsFlag("1,")).toThrow("Invalid part");

    expect(resolveTestTarget("2026/day03")).toBe("src/days/2026/day03");
    expect(resolveTestTarget("2026/day3")).toBe("src/days/2026/day03");
    expect(resolveTestTarget("2026/03")).toBe("src/days/2026/day03");
    expect(resolveTestTarget("2026/3")).toBe("src/days/2026/day03");
    expect(resolveTestTarget("2026-3")).toBe("src/days/2026/day03");
    expect(resolveTestTarget("3", { defaultYear: 2026 })).toBe("src/days/2026/day03");
    expect(resolveTestTarget("day03", { flagYear: 2025 })).toBe("src/days/2025/day03");
    expect(resolveTestTarget("2025")).toBe("src/days/2025");
    expect(resolveTestTarget("tests/lib/framework.test.ts")).toBe(
      "tests/lib/framework.test.ts",
    );

    expect(buildBunTestCommand([]).command).toEqual(["bun", "test"]);
    expect(
      buildBunTestCommand(["2026/day03", "--part", "2,1"]).command,
    ).toEqual(["bun", "test", "src/days/2026/day03", "-t", "part (?:1|2) -"]);
    expect(
      buildBunTestCommand(["2026/03", "--part", "1"]).command,
    ).toEqual(["bun", "test", "src/days/2026/day03", "-t", "part 1 -"]);
    expect(
      buildBunTestCommand(["2026/3", "--part=2"]).command,
    ).toEqual(["bun", "test", "src/days/2026/day03", "-t", "part 2 -"]);
    expect(
      buildBunTestCommand(["--watch", "2026/3", "-p", "2", "-t", "rotated"])
        .command,
    ).toEqual([
      "bun",
      "--watch",
      "test",
      "src/days/2026/day03",
      "-t",
      "part 2 -.*(?:rotated)",
    ]);
    expect(
      buildBunTestCommand(["--year", "2025", "--part", "1"]).command,
    ).toEqual(["bun", "test", "src/days/2025", "-t", "part 1 -"]);
    expect(
      buildBunTestCommand(["tests/lib/framework.test.ts", "--timeout", "5000"])
        .command,
    ).toEqual([
      "bun",
      "test",
      "tests/lib/framework.test.ts",
      "--timeout",
      "5000",
    ]);
    expect(() =>
      buildBunTestCommand(["2026/3", "--year", "2025"]),
    ).toThrow("Conflicting years");
    expect(() => buildBunTestCommand(["2026/3", "--part"])).toThrow(
      "Missing value",
    );
  });

  test("runDay isolates parsed state between part1 and part2 by default", () => {
    const loaded: LoadedDay<number[]> = {
      year: 2024,
      day: 1,
      title: "Mutation Check",
      module: {
        parse: (raw) => raw.split(",").map(Number),
        part1: (nums) => {
          nums.sort((a, b) => a - b);
          return nums[0];
        },
        part2: (nums) => nums[0],
        expected: { part1: 1, part2: 3 },
      },
    };

    const result = runDay(loaded, "3,1,2", { checkExpected: true });
    expect(result.year).toBe(2024);
    expect(result.part1?.answer).toBe(1);
    expect(result.part1?.matched).toBe(true);
    expect(result.part2?.answer).toBe(3);
    expect(result.part2?.matched).toBe(true);
  });

  test("computeBenchMetric and benchmarkDay", () => {
    const metric = computeBenchMetric([10, 2, 4, 6, 8]);
    expect(metric.runs).toBe(5);
    expect(metric.minMs).toBe(2);
    expect(metric.medianMs).toBe(6);
    expect(metric.meanMs).toBe(6);
    expect(metric.p95Ms).toBe(10);

    const loaded: LoadedDay<number[]> = {
      year: 2025,
      day: 2,
      title: "Bench Check",
      module: {
        parse: (raw) => raw.split(",").map(Number),
        part1: (nums) => nums.reduce((a, b) => a + b, 0),
        part2: (nums) => nums.length,
      },
    };

    const bench = benchmarkDay(loaded, "1,2,3", { runs: 5, warmup: 1 });
    expect(bench.year).toBe(2025);
    expect(bench.parse.runs).toBe(5);
    expect(bench.part1?.runs).toBe(5);
    expect(bench.part2?.runs).toBe(5);
  });

  test("renderTable aligns columns properly even with ANSI colors", () => {
    const out = renderTable(
      ["Day", "Score"],
      [
        ["Day 01", "\x1b[32m42 ✓\x1b[0m"],
        ["Day 02", "100"],
      ],
      ["left", "right"],
    );
    const plainLines = stripAnsi(out).split("\n");
    expect(plainLines).toHaveLength(6);
    const widths = plainLines.map((l) => l.length);
    expect(new Set(widths).size).toBe(1);
  });

  test("scaffoldDay and discoverDays support multiple years", async () => {
    const dir = await makeTempDir();
    const res2022 = await scaffoldDay(7, {
      year: 2022,
      title: "No Space Left On Device",
      rootDir: dir,
    });

    expect(res2022.year).toBe(2022);
    expect(res2022.created).toHaveLength(3);

    const indexPath = join(dir, "src", "days", "2022", "day07", "index.ts");
    const testPath = join(dir, "src", "days", "2022", "day07", "day07.test.ts");
    const testYamlPath = join(dir, "src", "days", "2022", "day07", "test.yml");

    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(testPath)).toBe(true);
    expect(existsSync(testYamlPath)).toBe(true);
    expect(await Bun.file(indexPath).text()).toContain(
      'export const title = "No Space Left On Device";',
    );
    expect(await Bun.file(testPath).text()).toContain("year: 2022");
    expect(loadYamlTestFileSync(testYamlPath)).toEqual({
      examples: [],
      expected: undefined,
    });

    // Replace @/lib import in temp dir (which has no tsconfig.json) so Bun can import it directly.
    await Bun.write(indexPath, 'export const title = "No Space Left On Device";\n');
    await scaffoldDay(2, { year: 2024, title: "Red-Nosed Reports", rootDir: dir });
    await Bun.write(
      join(dir, "src", "days", "2024", "day02", "index.ts"),
      'export const title = "Red-Nosed Reports";\n',
    );
    await scaffoldDay(1, { year: 2024, title: "Historian Hysteria", rootDir: dir });
    await Bun.write(
      join(dir, "src", "days", "2024", "day01", "index.ts"),
      'export const title = "Historian Hysteria";\n',
    );

    const only2024 = await discoverDays({ year: 2024, rootDir: dir });
    expect(only2024.map((d) => [d.year, d.day])).toEqual([
      [2024, 1],
      [2024, 2],
    ]);

    const allYears = await discoverDays({ year: "all", rootDir: dir });
    expect(allYears.map((d) => [d.year, d.day])).toEqual([
      [2022, 7],
      [2024, 1],
      [2024, 2],
    ]);
  });

  test("parseYamlTestSpec parses tests, multiline data, file refs, and expected", () => {
    const yaml = `
tests:
  - name: square
    part1: 0
    part2: 1
    data: |
      #...#
      .....
      #...#
  - part2: "abc"
    input: single line
  - file: example.txt
    part1: 42
    part2:

expected:
  part1: 100
  part2: 200
`;

    expect(parseYamlTestSpec(yaml)).toEqual({
      examples: [
        {
          name: "square",
          input: "#...#\n.....\n#...#\n",
          part1: 0,
          part2: 1,
        },
        {
          name: undefined,
          input: "single line",
          part1: undefined,
          part2: "abc",
        },
        {
          name: undefined,
          input: { file: "example.txt" },
          part1: 42,
          part2: undefined,
        },
      ],
      expected: {
        part1: 100,
        part2: 200,
      },
    });

    expect(parseYamlTestSpec("")).toEqual({ examples: [] });
    expect(parseYamlTestSpec("# comment only\n")).toEqual({ examples: [] });
    expect(parseYamlTestSpec("tests:\n")).toEqual({
      examples: [],
      expected: undefined,
    });
  });

  test("parseYamlTestSpec validates malformed YAML structures", () => {
    expect(() => parseYamlTestSpec("tests: [unclosed")).toThrow(
      "Failed to parse YAML test file",
    );
    expect(() => parseYamlTestSpec("- just a list")).toThrow(
      "top-level value must be a mapping",
    );
    expect(() => parseYamlTestSpec("tests: 123")).toThrow(
      '"tests" must be a list',
    );
    expect(() => parseYamlTestSpec("tests:\n  - part1: 1\n")).toThrow(
      "Missing input",
    );
    expect(() =>
      parseYamlTestSpec("tests:\n  - data: a\n    file: b.txt\n"),
    ).toThrow("Ambiguous input");
    expect(() =>
      parseYamlTestSpec("tests:\n  - data: a\n    part1: true\n"),
    ).toThrow("Invalid test.yml tests[0].part1");
    expect(() => parseYamlTestSpec("expected: 42")).toThrow(
      '"expected" must be a mapping',
    );
  });

  test("resolveDayTestYamlPath auto-discovers test.yml/test.yaml and respects file option", async () => {
    const dir = await makeTempDir();
    const dayDir = join(dir, "src", "days", "2026", "day05");
    await mkdir(dayDir, { recursive: true });

    expect(resolveDayTestYamlPath(5, { year: 2026 }, { rootDir: dir })).toBe(
      undefined,
    );

    const yamlAlt = join(dayDir, "test.yaml");
    await Bun.write(yamlAlt, "tests: []\n");
    expect(resolveDayTestYamlPath(5, { year: 2026 }, { rootDir: dir })).toBe(
      yamlAlt,
    );

    const ymlDefault = join(dayDir, "test.yml");
    await Bun.write(ymlDefault, "tests: []\n");
    expect(resolveDayTestYamlPath(5, { year: 2026 }, { rootDir: dir })).toBe(
      ymlDefault,
    );

    expect(
      resolveDayTestYamlPath(5, { year: 2026, file: false }, { rootDir: dir }),
    ).toBe(undefined);

    const customPath = join(dayDir, "custom.yml");
    await Bun.write(customPath, "tests: []\n");
    expect(
      resolveDayTestYamlPath(
        5,
        { year: 2026, file: "custom.yml" },
        { rootDir: dir },
      ),
    ).toBe(customPath);

    expect(() =>
      resolveDayTestYamlPath(
        5,
        { year: 2026, file: "missing.yml" },
        { rootDir: dir },
      ),
    ).toThrow("Test file not found");
  });

  test("fetchDayInput downloads for older years, caches, and validates responses", async () => {
    const dir = await makeTempDir();
    const prevSession = process.env.AOC_SESSION;
    process.env.AOC_SESSION = "test-session-token";

    const requestedUrls: string[] = [];
    const mockFetch = (async (input: string | URL | Request) => {
      requestedUrls.push(String(input));
      return new Response("123\n456\n", { status: 200 });
    }) as unknown as typeof fetch;

    try {
      const first = await fetchDayInput(3, {
        year: 2019,
        rootDir: dir,
        fetchFn: mockFetch,
      });
      expect(first.year).toBe(2019);
      expect(first.cached).toBe(false);
      expect(requestedUrls).toEqual(["https://adventofcode.com/2019/day/3/input"]);
      expect(first.path).toBe(join(dir, "inputs", "2019", "day03", "input.txt"));
      expect(await readInput(3, { year: 2019, rootDir: dir })).toBe("123\n456");

      const second = await fetchDayInput(3, {
        year: 2019,
        rootDir: dir,
        fetchFn: mockFetch,
      });
      expect(second.cached).toBe(true);
      expect(requestedUrls).toHaveLength(1);

      const failFetch = (async () =>
        new Response("Not Found", { status: 404 })) as unknown as typeof fetch;
      await expect(
        fetchDayInput(4, { year: 2019, rootDir: dir, fetchFn: failFetch }),
      ).rejects.toThrow("not available yet");
    } finally {
      if (prevSession === undefined) {
        delete process.env.AOC_SESSION;
      } else {
        process.env.AOC_SESSION = prevSession;
      }
    }
  });
});
