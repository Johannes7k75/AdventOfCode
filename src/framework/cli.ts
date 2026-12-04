import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fetchDayInput } from "./aoc-client.ts";
import { benchmarkDay, formatDuration, runDay } from "./bench.ts";
import {
  formatDay,
  getDayDir,
  getDefaultYear,
  getInputDir,
  readInput,
  validateDay,
  validateYear,
} from "./io.ts";
import { discoverDays, loadDay } from "./registry.ts";
import { color, renderTable } from "./table.ts";
import type { Answer, LoadedDay, PartResult } from "./types.ts";

export interface ScaffoldOptions {
  readonly year?: number;
  readonly title?: string;
  readonly force?: boolean;
  readonly rootDir?: string;
}

export interface ScaffoldResult {
  readonly year: number;
  readonly day: number;
  readonly created: readonly string[];
}

function renderIndexTemplate(title: string): string {
  return `import { lines } from "@/lib";

export const title = ${JSON.stringify(title)};

export function parse(input: string) {
  return lines(input);
}

export function part1(data: ReturnType<typeof parse>) {
  void data;
  return undefined;
}

export function part2(data: ReturnType<typeof parse>) {
  void data;
  return undefined;
}
`;
}

function renderTestTemplate(year: number, day: number): string {
  const padded = formatDay(day);
  return `import { testDay } from "@/framework/test-harness";
import * as day${padded} from "./index";

testDay(${day}, day${padded}, {
  year: ${year},
});
`;
}

function renderTestYamlTemplate(): string {
  return`# expected:
  #  part1:
  #  part2:
  tests:
  # - name: example
  #   part1:
  #   part2:
  #   data: |
  #     paste example input here
`;
}

export async function scaffoldDay(
  day: number,
  options: ScaffoldOptions = {},
): Promise<ScaffoldResult> {
  validateDay(day);
  const year = validateYear(options.year ?? getDefaultYear());
  const padded = formatDay(day);
  const rootDir = options.rootDir ?? process.cwd();
  const dayDir = getDayDir(day, { year, rootDir });
  const inputDir = getInputDir(day, { year, rootDir });

  const indexPath = join(dayDir, "index.ts");
  const testPath = join(dayDir, `day${padded}.test.ts`);
  const testYamlPath = join(dayDir, "test.yml");

  if (!options.force) {
    for (const target of [indexPath, testPath]) {
      if (existsSync(target)) {
        throw new Error(
          `File already exists: ${target}. Pass --force to overwrite.`,
        );
      }
    }
  }

  await mkdir(dayDir, { recursive: true });
  await mkdir(inputDir, { recursive: true });

  const title = options.title?.trim() || `Day ${padded}`;
  const created: string[] = [];

  await Bun.write(indexPath, renderIndexTemplate(title));
  created.push(indexPath);

  await Bun.write(testPath, renderTestTemplate(year, day));
  created.push(testPath);

  if (options.force || !existsSync(testYamlPath)) {
    await Bun.write(testYamlPath, renderTestYamlTemplate());
    created.push(testYamlPath);
  }

  return { year, day, created };
}

interface ParsedCliArgs {
  readonly positional: string[];
  readonly flags: Map<string, string | boolean>;
}

function parseCliArgs(argv: readonly string[]): ParsedCliArgs {
  const positional: string[] = [];
  const flags = new Map<string, string | boolean>();

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--debug" || arg === "-d") {
      flags.set("debug", true);
    } else if (arg.startsWith("--")) {
      const eqIdx = arg.indexOf("=");
      if (eqIdx !== -1) {
        flags.set(arg.slice(2, eqIdx), arg.slice(eqIdx + 1));
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("-")) {
          flags.set(key, next);
          i++;
        } else {
          flags.set(key, true);
        }
      }
    } else if (arg === "-y") {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("-")) {
        throw new Error("Missing value after `-y` (expected e.g. `-y 2024` or `-y all`).");
      }
      flags.set("year", next);
      i++;
    } else if (arg.startsWith("-y=")) {
      flags.set("year", arg.slice(3));
    } else if (arg === "-q" || arg === "--quiet") {
      flags.set("raw", true);
    } else if (arg === "-h") {
      flags.set("help", true);
    } else {
      positional.push(arg);
    }
  }

  return { positional, flags };
}

export function parseDayTarget(
  raw: string | undefined,
  flagYear?: number,
): { readonly year: number; readonly day: number } {
  if (raw === undefined) {
    throw new Error("Missing day number (expected e.g. `1` or `2024/1`).");
  }

  const slashOrDash = /^(\d{4})[/-](\d{1,2})$/.exec(raw.trim());
  if (slashOrDash) {
    const parsedYear = validateYear(Number(slashOrDash[1]));
    const parsedDay = validateDay(Number(slashOrDash[2]));
    if (flagYear !== undefined && flagYear !== parsedYear) {
      throw new Error(
        `Conflicting years: target specifies ${parsedYear}, but --year specifies ${flagYear}.`,
      );
    }
    return { year: parsedYear, day: parsedDay };
  }

  const day = validateDay(Number(raw));
  const year = validateYear(flagYear ?? getDefaultYear());
  return { year, day };
}

function parseExplicitYearFlag(flags: Map<string, string | boolean>): number | undefined {
  const yearFlag = flags.get("year");
  if (typeof yearFlag !== "string") return undefined;
  if (yearFlag === "all") {
    throw new Error("`--year all` is only supported for `solve` and `bench`, not single-day commands.");
  }
  return validateYear(Number(yearFlag));
}

function formatAnswerCell(result: PartResult | undefined): string {
  if (!result || result.answer === undefined) {
    return color.dim("—");
  }
  const valueStr = formatAnswerValue(result.answer);
  if (result.matched === true) {
    return `${valueStr} ${color.green("✓")}`;
  }
  if (result.matched === false) {
    return `${color.red(valueStr)} ${color.red(`✗ (${String(result.expected)})`)}`;
  }
  return valueStr;
}

function formatAnswerValue(answer: Answer): string {
  return String(answer);
}

function resolveYearScope(flags: Map<string, string | boolean>): number | "all" {
  if (flags.get("all-years") === true) {
    return "all";
  }
  const yearFlag = flags.get("year");
  if (yearFlag === "all") {
    return "all";
  }
  if (typeof yearFlag === "string") {
    return validateYear(Number(yearFlag));
  }
  return getDefaultYear();
}

async function resolveTargetDays(
  target: string | undefined,
  flags: Map<string, string | boolean>,
): Promise<{ days: LoadedDay[]; scopeLabel: string }> {
  const scope = resolveYearScope(flags);

  if (!target || target === "all") {
    const days = await discoverDays({ year: scope });
    const scopeLabel = scope === "all" ? "all years" : String(scope);
    return { days, scopeLabel };
  }

  if (target === "latest") {
    const days = await discoverDays({ year: scope });
    const scopeLabel = scope === "all" ? "all years" : String(scope);
    if (days.length === 0) return { days: [], scopeLabel };
    return { days: [days[days.length - 1]!], scopeLabel };
  }

  if (scope === "all") {
    throw new Error("Cannot combine `--year all` with a specific day number.");
  }

  const explicitYear = typeof flags.get("year") === "string" ? scope : undefined;
  const { year, day } = parseDayTarget(target, explicitYear);
  return {
    days: [await loadDay(day, { year })],
    scopeLabel: String(year),
  };
}

async function handleNew(args: ParsedCliArgs): Promise<void> {
  const flagYear = parseExplicitYearFlag(args.flags);
  const { year, day } = parseDayTarget(args.positional[0], flagYear);
  const titleFlag = args.flags.get("title");
  const title = typeof titleFlag === "string" ? titleFlag : undefined;
  const force = args.flags.get("force") === true;
  const shouldFetch =
    args.flags.get("fetch") === true || Boolean(process.env.AOC_SESSION?.trim());

  const { created } = await scaffoldDay(day, { year, title, force });
  console.log(color.green(`Scaffolded ${year} Day ${formatDay(day)}:`));
  for (const path of created) {
    console.log(`  ${color.dim("+")} ${path}`);
  }

  if (day >= 1 && shouldFetch) {
    try {
      const fetched = await fetchDayInput(day, { year, force });
      const status = fetched.cached ? "cached" : "downloaded";
      console.log(
        color.cyan(`  Input ${status} (${fetched.bytes} bytes): ${fetched.path}`),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(color.yellow(`  Note: Could not auto-fetch input — ${message}`));
    }
  }
}

async function handleFetch(args: ParsedCliArgs): Promise<void> {
  const flagYear = parseExplicitYearFlag(args.flags);
  const { year, day } = parseDayTarget(args.positional[0], flagYear);
  const force = args.flags.get("force") === true;

  const result = await fetchDayInput(day, { year, force });
  const label = result.cached ? "Using cached input" : "Downloaded input";
  console.log(
    `${color.green("✓")} ${label} for ${result.year} Day ${formatDay(day)} (${result.bytes} bytes) → ${result.path}`,
  );
}

async function handleSolve(args: ParsedCliArgs): Promise<void> {
  const target = args.positional[0];
  const exampleFlag = args.flags.get("example");
  const filename =
    typeof exampleFlag === "string"
      ? exampleFlag
      : exampleFlag === true
        ? "example.txt"
        : "input.txt";
  const isExample = exampleFlag !== undefined;

  const partFlag = args.flags.get("part");
  const part =
    partFlag === "1" ? 1 : partFlag === "2" ? 2 : undefined;
  const rawOutput = args.flags.get("raw") === true;

  const { days, scopeLabel } = await resolveTargetDays(target, args.flags);
  if (days.length === 0) {
    if (!rawOutput) {
      console.log(
        color.yellow(
          `No days found for ${scopeLabel} (day01..day25). Run \`just new ${scopeLabel === "all years" ? "2024/1" : scopeLabel === String(getDefaultYear()) ? "1" : `${scopeLabel}/1`}\` to start.`,
        ),
      );
    }
    return;
  }

  const rows: string[][] = [];
  let grandTotalMs = 0;

  for (const loaded of days) {
    const raw = await readInput(loaded.day, { year: loaded.year, filename });
    const result = runDay(loaded, raw, {
      part,
      checkExpected: !isExample,
    });
    grandTotalMs += result.totalMs;

    if (rawOutput) {
      if (result.part1?.answer !== undefined) {
        console.log(formatAnswerValue(result.part1.answer));
      }
      if (result.part2?.answer !== undefined) {
        console.log(formatAnswerValue(result.part2.answer));
      }
      continue;
    }

    rows.push([
      String(result.year),
      `Day ${formatDay(result.day)}`,
      result.title,
      formatAnswerCell(result.part1),
      formatAnswerCell(result.part2),
      formatDuration(result.parseMs),
      result.part1 ? formatDuration(result.part1.durationMs) : color.dim("—"),
      result.part2 ? formatDuration(result.part2.durationMs) : color.dim("—"),
      color.cyan(formatDuration(result.totalMs)),
    ]);
  }

  if (rawOutput) {
    return;
  }

  console.log(
    renderTable(
      ["Year", "Day", "Title", "Part 1", "Part 2", "Parse", "P1 Time", "P2 Time", "Total"],
      rows,
      ["left", "left", "left", "right", "right", "right", "right", "right", "right"],
    ),
  );

  const sourceNote = isExample ? ` (${filename})` : "";
  console.log(
    color.dim(
      `Solved ${days.length} day(s)${sourceNote} in ${formatDuration(grandTotalMs)} total.`,
    ),
  );
}

async function handleBench(args: ParsedCliArgs): Promise<void> {
  const target = args.positional[0];
  const runsFlag = args.flags.get("runs");
  const warmupFlag = args.flags.get("warmup");
  const runs = typeof runsFlag === "string" ? Number(runsFlag) : 50;
  const warmup = typeof warmupFlag === "string" ? Number(warmupFlag) : 5;

  const { days, scopeLabel } = await resolveTargetDays(target, args.flags);
  if (days.length === 0) {
    console.log(
      color.yellow(
        `No days found for ${scopeLabel} (day01..day25). Run \`just new ${scopeLabel === "all years" ? "2024/1" : scopeLabel === String(getDefaultYear()) ? "1" : `${scopeLabel}/1`}\` to start.`,
      ),
    );
    return;
  }

  const rows: string[][] = [];
  let grandMedianMs = 0;

  for (const loaded of days) {
    const raw = await readInput(loaded.day, { year: loaded.year, filename: "input.txt" });
    const bench = benchmarkDay(loaded, raw, { runs, warmup });
    grandMedianMs += bench.totalMedianMs;

    const maxRuns = Math.max(
      bench.parse.runs,
      bench.part1?.runs ?? 0,
      bench.part2?.runs ?? 0,
    );
    const totalP95Ms =
      bench.parse.p95Ms +
      (bench.part1?.p95Ms ?? 0) +
      (bench.part2?.p95Ms ?? 0);

    rows.push([
      String(bench.year),
      `Day ${formatDay(bench.day)}`,
      bench.title,
      formatDuration(bench.parse.medianMs),
      bench.part1 ? formatDuration(bench.part1.medianMs) : color.dim("—"),
      bench.part2 ? formatDuration(bench.part2.medianMs) : color.dim("—"),
      color.cyan(formatDuration(bench.totalMedianMs)),
      formatDuration(totalP95Ms),
      String(maxRuns),
    ]);
  }

  console.log(
    renderTable(
      ["Year", "Day", "Title", "Parse (med)", "P1 (med)", "P2 (med)", "Total (med)", "Total (p95)", "Runs"],
      rows,
      ["left", "left", "left", "right", "right", "right", "right", "right", "right"],
    ),
  );
  console.log(
    color.dim(
      `Combined median across ${days.length} day(s): ${formatDuration(grandMedianMs)}.`,
    ),
  );
}

function printHelp(): void {
  console.log(`${color.bold("Advent of Code Multi-Year CLI")} (default year: ${getDefaultYear()})

Usage:
  bun run new <day | YYYY/day> [--year YYYY | -y YYYY] [--title "..."] [--fetch] [--force]
  bun run fetch <day | YYYY/day> [--year YYYY | -y YYYY] [--force]
  bun run solve [day | YYYY/day | all | latest] [--year YYYY | --year all | --all-years] [--example [file]] [--part 1|2] [--raw] [--debug]
  bun run bench [day | YYYY/day | all | latest] [--year YYYY | --year all | --all-years] [--runs 50] [--warmup 5]
`);
}

async function main(): Promise<void> {
  const [command, ...rest] = Bun.argv.slice(2);
  const parsed = parseCliArgs(rest);

  if (!command || command === "--help" || command === "-h" || parsed.flags.get("help")) {
    printHelp();
    return;
  }

  if (parsed.flags.get("debug") === true) {
    process.env.DEBUG = "1";
  }

  switch (command) {
    case "new":
      await handleNew(parsed);
      break;
    case "fetch":
      await handleFetch(parsed);
      break;
    case "solve":
      await handleSolve(parsed);
      break;
    case "bench":
      await handleBench(parsed);
      break;
    default:
      console.error(color.red(`Unknown command: ${command}\n`));
      printHelp();
      process.exitCode = 1;
  }
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(color.red(`Error: ${message}`));
    process.exitCode = 1;
  });
}
