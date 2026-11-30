import { describe, expect, test } from "bun:test";
import {
  formatDay,
  getDefaultYear,
  inputExistsSync,
  readInput,
  resolveExampleInput,
  validateYear,
} from "./io.ts";
import type { DayModule, DayTestSpec } from "./types.ts";

export interface TestDayOptions {
  readonly rootDir?: string;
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

  describe(label, () => {
    const examples = spec.examples ?? [];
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
          const raw = await resolveExampleInput(day, example.input, {
            year,
            rootDir,
          });
          expect(part1Fn(parseFn(raw))).toBe(expectedPart1);
        });
      }

      if (example.part2 !== undefined && mod.part2) {
        const expectedPart2 = example.part2;
        const part2Fn = mod.part2;
        test(`part 2 - ${exampleName}`, async () => {
          const raw = await resolveExampleInput(day, example.input, {
            year,
            rootDir,
          });
          expect(part2Fn(parseFn(raw))).toBe(expectedPart2);
        });
      }
    }

    const expected = { ...mod.expected, ...spec.expected };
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
          const raw = await readInput(day, {
            year,
            filename: "input.txt",
            rootDir,
          });
          expect(part1Fn(parseFn(raw))).toBe(expectedPart1);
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
          const raw = await readInput(day, {
            year,
            filename: "input.txt",
            rootDir,
          });
          expect(part2Fn(parseFn(raw))).toBe(expectedPart2);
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
