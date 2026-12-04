import {
  formatDay,
  getDefaultYear,
  validateDay,
  validateYear,
} from "./io.ts";
import { color } from "./table.ts";

export type PartNumber = 1 | 2;

export interface BuildTestCommandOptions {
  readonly defaultYear?: number;
  readonly bunExecutable?: string;
}

export interface BuiltTestCommand {
  readonly command: readonly string[];
  readonly help: boolean;
}

const VALUE_PASSTHROUGH_FLAGS = new Set([
  "--timeout",
  "--rerun-each",
  "--concurrency",
  "--max-concurrency",
  "--seed",
  "--preload",
  "-r",
  "--cwd",
  "--root",
  "--reporter",
  "--reporter-outfile",
  "--coverage-dir",
]);

export function parsePartsFlag(raw: string): PartNumber[] {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error("Missing value for --part (expected 1, 2, or 1,2).");
  }

  const parts = new Set<PartNumber>();
  for (const token of trimmed.split(",")) {
    const cleaned = token.trim();
    if (cleaned === "1") {
      parts.add(1);
    } else if (cleaned === "2") {
      parts.add(2);
    } else {
      throw new Error(
        `Invalid part ${JSON.stringify(cleaned)} in --part ${JSON.stringify(raw)} (expected 1 or 2).`,
      );
    }
  }

  return [...parts].sort((a, b) => a - b);
}

export function resolveTestTarget(
  raw: string,
  options: { readonly flagYear?: number; readonly defaultYear?: number } = {},
): string {
  const trimmed = raw.trim();

  // Matches YYYY/dayXX, YYYY/dayX, YYYY/XX, YYYY/X (with / or - separator)
  const yearDayMatch = /^(\d{4})[/-](?:day)?(\d{1,2})$/i.exec(trimmed);
  if (yearDayMatch) {
    const year = validateYear(Number(yearDayMatch[1]));
    const day = validateDay(Number(yearDayMatch[2]));
    if (options.flagYear !== undefined && options.flagYear !== year) {
      throw new Error(
        `Conflicting years: target specifies ${year}, but --year specifies ${options.flagYear}.`,
      );
    }
    return `src/days/${year}/day${formatDay(day)}`;
  }

  // Matches dayXX, dayX, XX, X (1..25)
  const dayOnlyMatch = /^(?:day)?(\d{1,2})$/i.exec(trimmed);
  if (dayOnlyMatch) {
    const day = validateDay(Number(dayOnlyMatch[1]));
    const year = validateYear(
      options.flagYear ?? options.defaultYear ?? getDefaultYear(),
    );
    return `src/days/${year}/day${formatDay(day)}`;
  }

  // Matches YYYY (4-digit year)
  const yearOnlyMatch = /^(\d{4})$/.exec(trimmed);
  if (yearOnlyMatch) {
    const year = validateYear(Number(yearOnlyMatch[1]));
    if (options.flagYear !== undefined && options.flagYear !== year) {
      throw new Error(
        `Conflicting years: target specifies ${year}, but --year specifies ${options.flagYear}.`,
      );
    }
    return `src/days/${year}`;
  }

  // Pass through any other path or bun test filter unchanged
  return raw;
}

export function buildBunTestCommand(
  argv: readonly string[],
  options: BuildTestCommandOptions = {},
): BuiltTestCommand {
  const bunExecutable = options.bunExecutable ?? "bun";
  const defaultYear = options.defaultYear ?? getDefaultYear();

  let watch = false;
  let flagYear: number | undefined;
  const selectedParts = new Set<PartNumber>();
  let namePattern: string | undefined;
  const rawTargets: string[] = [];
  const passthroughFlags: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;

    if (arg === "--help" || arg === "-h") {
      return { command: [], help: true };
    }

    if (arg === "--watch" || arg === "-w") {
      watch = true;
      continue;
    }

    if (arg === "--part" || arg === "-p") {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("-")) {
        throw new Error("Missing value after `--part` (expected 1, 2, or 1,2).");
      }
      for (const part of parsePartsFlag(next)) {
        selectedParts.add(part);
      }
      i++;
      continue;
    }

    if (arg.startsWith("--part=")) {
      for (const part of parsePartsFlag(arg.slice("--part=".length))) {
        selectedParts.add(part);
      }
      continue;
    }

    if (arg.startsWith("-p=")) {
      for (const part of parsePartsFlag(arg.slice("-p=".length))) {
        selectedParts.add(part);
      }
      continue;
    }

    if (arg === "--year" || arg === "-y") {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("-")) {
        throw new Error("Missing value after `--year` (expected e.g. `2026`).");
      }
      flagYear = validateYear(Number(next));
      i++;
      continue;
    }

    if (arg.startsWith("--year=")) {
      flagYear = validateYear(Number(arg.slice("--year=".length)));
      continue;
    }

    if (arg.startsWith("-y=")) {
      flagYear = validateYear(Number(arg.slice("-y=".length)));
      continue;
    }

    if (arg === "-t" || arg === "--test-name-pattern") {
      const next = argv[i + 1];
      if (next === undefined) {
        throw new Error(`Missing value after \`${arg}\`.`);
      }
      namePattern = next;
      i++;
      continue;
    }

    if (arg.startsWith("--test-name-pattern=")) {
      namePattern = arg.slice("--test-name-pattern=".length);
      continue;
    }

    if (VALUE_PASSTHROUGH_FLAGS.has(arg)) {
      passthroughFlags.push(arg);
      const next = argv[i + 1];
      if (next !== undefined) {
        passthroughFlags.push(next);
        i++;
      }
      continue;
    }

    if (arg.startsWith("-")) {
      passthroughFlags.push(arg);
      continue;
    }

    rawTargets.push(arg);
  }

  const resolvedTargets = rawTargets.map((target) =>
    resolveTestTarget(target, { flagYear, defaultYear }),
  );
  if (resolvedTargets.length === 0 && flagYear !== undefined) {
    resolvedTargets.push(`src/days/${flagYear}`);
  }

  const command: string[] = [bunExecutable];
  if (watch) {
    command.push("--watch");
  }
  command.push("test");
  command.push(...resolvedTargets);

  if (selectedParts.size > 0) {
    const sorted = [...selectedParts].sort((a, b) => a - b);
    const partRegex =
      sorted.length === 1 ? `part ${sorted[0]} -` : `part (?:${sorted.join("|")}) -`;
    const combinedPattern = namePattern
      ? `${partRegex}.*(?:${namePattern})`
      : partRegex;
    command.push("-t", combinedPattern);
  } else if (namePattern !== undefined) {
    command.push("-t", namePattern);
  }

  command.push(...passthroughFlags);

  return { command, help: false };
}

function printHelp(): void {
  console.log(`${color.bold("Advent of Code Test Runner")} (default year: ${getDefaultYear()})

Usage:
  just test [target...] [--part 1|2|1,2|2,1] [--year YYYY | -y YYYY] [--watch] [bun test flags...]

Targets:
  2026/day03, 2026/03, 2026/3   Run tests for a specific year & day
  day03, 03, 3                  Run tests for a day in the default (or --year) year
  2026                          Run all day tests for a year
  <path>                        Pass any test file or directory directly to bun test

Examples:
  just test 2026/day03 --part 2,1
  just test 2026/03 --part 2
  just test 2026/3 --part 1
  just watch 2026/3 --part 2
`);
}

async function main(): Promise<void> {
  const built = buildBunTestCommand(Bun.argv.slice(2), {
    bunExecutable: process.execPath,
  });

  if (built.help) {
    printHelp();
    return;
  }

  const proc = Bun.spawn([...built.command], {
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  });

  process.exitCode = await proc.exited;
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(color.red(`Error: ${message}`));
    process.exitCode = 1;
  });
}
