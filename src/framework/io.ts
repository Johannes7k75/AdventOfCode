import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ExampleInput } from "./types.ts";

export const DEFAULT_YEAR = 2026;

export interface InputOptions {
  readonly year?: number;
  readonly filename?: string;
  readonly rootDir?: string;
}

export function validateYear(year: number): number {
  if (!Number.isInteger(year) || year < 2015 || year > 2100) {
    throw new RangeError(
      `Year must be an integer between 2015 and 2100 (got ${String(year)}).`,
    );
  }
  return year;
}

export function getDefaultYear(): number {
  const raw = process.env.AOC_YEAR?.trim();
  if (!raw) return DEFAULT_YEAR;
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && parsed >= 2015 && parsed <= 2100) {
    return parsed;
  }
  return DEFAULT_YEAR;
}

export function validateDay(day: number): number {
  if (!Number.isInteger(day) || day < 1 || day > 25) {
    throw new RangeError(`Day must be an integer between 1 and 25 (got ${String(day)}).`);
  }
  return day;
}

export function formatDay(day: number): string {
  return String(validateDay(day)).padStart(2, "0");
}

export function getDayDir(
  day: number,
  options: { readonly year?: number; readonly rootDir?: string } = {},
): string {
  const year = validateYear(options.year ?? getDefaultYear());
  const rootDir = options.rootDir ?? process.cwd();
  return join(rootDir, "src", "days", String(year), `day${formatDay(day)}`);
}

export function getInputDir(
  day: number,
  options: { readonly year?: number; readonly rootDir?: string } = {},
): string {
  const year = validateYear(options.year ?? getDefaultYear());
  const rootDir = options.rootDir ?? process.cwd();
  return join(rootDir, "inputs", String(year), `day${formatDay(day)}`);
}

export function getInputPath(day: number, options: InputOptions = {}): string {
  const filename = options.filename ?? "input.txt";
  return join(getInputDir(day, options), filename);
}

/**
 * Normalizes CRLF line endings to LF and strips a single trailing newline
 * while preserving leading/trailing spaces and internal blank lines.
 */
export function normalizeInput(raw: string): string {
  return raw.replace(/\r\n/g, "\n").replace(/\n$/, "");
}

export function inputExistsSync(day: number, options: InputOptions = {}): boolean {
  return existsSync(getInputPath(day, options));
}

export async function readInput(
  day: number,
  options: InputOptions = {},
): Promise<string> {
  const year = validateYear(options.year ?? getDefaultYear());
  const filename = options.filename ?? "input.txt";
  const path = getInputPath(day, { ...options, year, filename });
  const file = Bun.file(path);

  if (!(await file.exists())) {
    const target = year === getDefaultYear() ? String(day) : `${year}/${day}`;
    const hint =
      filename === "input.txt"
        ? ` Run \`just fetch ${target}\` (or \`bun run fetch ${target}\`) to download it.`
        : "";
    throw new Error(`Input file not found: ${path}.${hint}`);
  }
  return normalizeInput(await file.text());
}

export async function resolveExampleInput(
  day: number,
  input: ExampleInput,
  options: { readonly year?: number; readonly rootDir?: string } = {},
): Promise<string> {
  if (typeof input === "string") {
    return normalizeInput(input);
  }
  return readInput(day, { ...options, filename: input.file });
}
