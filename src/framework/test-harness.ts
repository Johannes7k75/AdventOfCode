import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { withDebugScope } from "../lib/debug.ts";
import {
  formatDay,
  getDayDir,
  getDefaultYear,
  inputExistsSync,
  readInput,
  resolveExampleInput,
  validateYear,
} from "./io.ts";
import type {
  Answer,
  DayModule,
  DayTestSpec,
  ExampleCase,
  ExampleInput,
  ExpectedAnswers,
  YamlTestSpec,
} from "./types.ts";

export interface TestDayOptions {
  readonly rootDir?: string;
}

const DEFAULT_YAML_FILENAMES = ["test.yml", "test.yaml"] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAnswer(value: unknown, fieldLabel: string): Answer | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint"
  ) {
    return value;
  }
  throw new Error(
    `Invalid ${fieldLabel}: expected string, number, or bigint, got ${typeof value}.`,
  );
}

function parseYamlExample(
  raw: unknown,
  index: number,
  source: string,
): ExampleCase {
  const entryLabel = `${source} tests[${index}]`;
  if (!isPlainObject(raw)) {
    throw new Error(`Invalid test entry at ${entryLabel}: expected an object.`);
  }

  let name: string | undefined;
  if (raw.name !== undefined && raw.name !== null) {
    if (typeof raw.name !== "string") {
      throw new Error(`Invalid name at ${entryLabel}: expected a string.`);
    }
    name = raw.name;
  }

  const hasData = raw.data !== undefined && raw.data !== null;
  const hasInput = raw.input !== undefined && raw.input !== null;
  const hasFile = raw.file !== undefined && raw.file !== null;
  const inputSourceCount = Number(hasData) + Number(hasInput) + Number(hasFile);

  if (inputSourceCount === 0) {
    throw new Error(
      `Missing input at ${entryLabel}: specify "data", "input", or "file".`,
    );
  }
  if (inputSourceCount > 1) {
    throw new Error(
      `Ambiguous input at ${entryLabel}: specify only one of "data", "input", or "file".`,
    );
  }

  let input: ExampleInput;
  if (hasFile) {
    if (typeof raw.file !== "string" || raw.file.length === 0) {
      throw new Error(
        `Invalid file at ${entryLabel}: expected a non-empty string.`,
      );
    }
    input = { file: raw.file };
  } else if (hasData) {
    if (typeof raw.data === "string") {
      input = raw.data;
    } else if (typeof raw.data === "number" || typeof raw.data === "bigint") {
      input = String(raw.data);
    } else {
      throw new Error(`Invalid data at ${entryLabel}: expected a string.`);
    }
  } else {
    if (typeof raw.input === "string") {
      input = raw.input;
    } else if (typeof raw.input === "number" || typeof raw.input === "bigint") {
      input = String(raw.input);
    } else if (
      isPlainObject(raw.input) &&
      typeof raw.input.file === "string" &&
      raw.input.file.length > 0
    ) {
      input = { file: raw.input.file };
    } else {
      throw new Error(
        `Invalid input at ${entryLabel}: expected a string or { file: string }.`,
      );
    }
  }

  const part1 = parseAnswer(raw.part1, `${entryLabel}.part1`);
  const part2 = parseAnswer(raw.part2, `${entryLabel}.part2`);

  return { name, input, part1, part2 };
}

export function parseYamlTestSpec(
  content: string,
  source = "test.yml",
): YamlTestSpec {
  let parsed: unknown;
  try {
    parsed = Bun.YAML.parse(content);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to parse YAML test file (${source}): ${message}`);
  }

  if (parsed === null || parsed === undefined) {
    return { examples: [] };
  }

  if (!isPlainObject(parsed)) {
    throw new Error(
      `Invalid YAML test file (${source}): top-level value must be a mapping.`,
    );
  }

  const hasTests = parsed.tests !== undefined && parsed.tests !== null;
  const hasExamples = parsed.examples !== undefined && parsed.examples !== null;
  if (hasTests && hasExamples) {
    throw new Error(
      `Invalid YAML test file (${source}): specify either "tests" or "examples", not both.`,
    );
  }

  const rawList = hasTests ? parsed.tests : parsed.examples;
  let examples: ExampleCase[] = [];
  if (rawList !== undefined && rawList !== null) {
    if (!Array.isArray(rawList)) {
      throw new Error(
        `Invalid YAML test file (${source}): "tests" must be a list.`,
      );
    }
    examples = rawList.map((entry, index) =>
      parseYamlExample(entry, index, source),
    );
  }

  let expected: ExpectedAnswers | undefined;
  if (parsed.expected !== undefined && parsed.expected !== null) {
    if (!isPlainObject(parsed.expected)) {
      throw new Error(
        `Invalid YAML test file (${source}): "expected" must be a mapping.`,
      );
    }
    expected = {
      part1: parseAnswer(parsed.expected.part1, `${source} expected.part1`),
      part2: parseAnswer(parsed.expected.part2, `${source} expected.part2`),
    };
  }

  return { examples, expected };
}

export function loadYamlTestFileSync(filePath: string): YamlTestSpec {
  const content = readFileSync(filePath, "utf8");
  return parseYamlTestSpec(content, filePath);
}

export function resolveDayTestYamlPath(
  day: number,
  spec: DayTestSpec = {},
  options: TestDayOptions = {},
): string | undefined {
  if (spec.file === false) {
    return undefined;
  }

  const year = validateYear(spec.year ?? getDefaultYear());
  const dayDir = getDayDir(day, { year, rootDir: options.rootDir });

  if (typeof spec.file === "string") {
    const target = isAbsolute(spec.file) ? spec.file : join(dayDir, spec.file);
    if (!existsSync(target)) {
      throw new Error(`Test file not found: ${target}.`);
    }
    return target;
  }

  for (const filename of DEFAULT_YAML_FILENAMES) {
    const candidate = join(dayDir, filename);
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function mergeExpected(
  ...sources: readonly (ExpectedAnswers | undefined)[]
): ExpectedAnswers {
  let part1: Answer | undefined;
  let part2: Answer | undefined;
  for (const source of sources) {
    if (source?.part1 !== undefined) part1 = source.part1;
    if (source?.part2 !== undefined) part2 = source.part2;
  }
  return { part1, part2 };
}

async function withExampleTestEnv(
  isExample: boolean,
  run: () => Promise<void>,
): Promise<void> {
  const prev = process.env.AOC_TEST;
  process.env.AOC_TEST = isExample ? "1" : "0";
  try {
    await withDebugScope(run);
  } finally {
    if (prev === undefined) {
      delete process.env.AOC_TEST;
    } else {
      process.env.AOC_TEST = prev;
    }
  }
}

export function testDay<TParsed = string>(
  day: number,
  mod: DayModule<TParsed>,
  spec: DayTestSpec = {},
  options: TestDayOptions = {},
): void {
  const year = validateYear(spec.year ?? getDefaultYear());
  const padded = formatDay(day);
  const label = mod.title
    ? `${year} Day ${padded} — ${mod.title}`
    : `${year} Day ${padded}`;
  const parseFn = mod.parse ?? ((raw: string) => raw as unknown as TParsed);
  const rootDir = options.rootDir;

  const yamlPath = resolveDayTestYamlPath(day, spec, options);
  const yamlSpec = yamlPath ? loadYamlTestFileSync(yamlPath) : { examples: [] };

  describe(label, () => {
    const examples = [...(spec.examples ?? []), ...yamlSpec.examples];
    for (let i = 0; i < examples.length; i++) {
      const example = examples[i]!;
      const exampleName =
        example.name ??
        (typeof example.input === "string"
          ? `example ${i + 1}`
          : example.input.file);

      if (example.part1 !== undefined && mod.part1) {
        const expectedPart1 = example.part1;
        const part1Fn = mod.part1;
        test(`part 1 - ${exampleName}`, async () => {
          await withExampleTestEnv(true, async () => {
            const raw = await resolveExampleInput(day, example.input, {
              
              year,
              
              rootDir,
            });
            expect(part1Fn(parseFn(raw))).toBe(expectedPart1);
          });
        });
      }

      if (example.part2 !== undefined && mod.part2) {
        const expectedPart2 = example.part2;
        const part2Fn = mod.part2;
        test(`part 2 - ${exampleName}`, async () => {
          await withExampleTestEnv(true, async () => {
            const raw = await resolveExampleInput(day, example.input, {
              
              year,
              
              rootDir,
            });
            expect(part2Fn(parseFn(raw))).toBe(expectedPart2);
          });
        });
      }
    }

    const expected = mergeExpected(
      mod.expected,
      yamlSpec.expected,
      spec.expected,
    );
    const hasRealInput = inputExistsSync(day, {
      year,
      filename: "input.txt",
      rootDir,
    });

    if (expected.part1 !== undefined && mod.part1) {
      const expectedPart1 = expected.part1;
      const part1Fn = mod.part1;
      if (hasRealInput) {
        test("part 1 - real input", async () => {
          await withExampleTestEnv(false, async () => {
            const raw = await readInput(day, {
              
              year,
              
              filename: "input.txt",
              
              rootDir,
            });
            expect(part1Fn(parseFn(raw))).toBe(expectedPart1);
          });
        });
      } else {
        test.skip(
          `part 1 - real input (missing inputs/${year}/day${padded}/input.txt)`,
          () => {},
        );
      }
    }

    if (expected.part2 !== undefined && mod.part2) {
      const expectedPart2 = expected.part2;
      const part2Fn = mod.part2;
      if (hasRealInput) {
        test("part 2 - real input", async () => {
          await withExampleTestEnv(false, async () => {
            const raw = await readInput(day, {
              
              year,
              
              filename: "input.txt",
              
              rootDir,
            });
            expect(part2Fn(parseFn(raw))).toBe(expectedPart2);
          });
        });
      } else {
        test.skip(
          `part 2 - real input (missing inputs/${year}/day${padded}/input.txt)`,
          () => {},
        );
      }
    }
  });
}
