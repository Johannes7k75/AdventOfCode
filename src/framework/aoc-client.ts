import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import {
  getDefaultYear,
  getInputPath,
  inputExistsSync,
  validateDay,
  validateYear,
} from "./io.ts";

export interface FetchInputOptions {
  readonly year?: number;
  readonly force?: boolean;
  readonly rootDir?: string;
  readonly fetchFn?: typeof fetch;
}

export interface FetchInputResult {
  readonly year: number;
  readonly path: string;
  readonly cached: boolean;
  readonly bytes: number;
}

export async function fetchDayInput(
  day: number,
  options: FetchInputOptions = {},
): Promise<FetchInputResult> {
  validateDay(day);

  const year = validateYear(options.year ?? getDefaultYear());
  const rootDir = options.rootDir ?? process.cwd();
  const path = getInputPath(day, { year, filename: "input.txt", rootDir });

  if (!options.force && inputExistsSync(day, { year, filename: "input.txt", rootDir })) {
    const existing = Bun.file(path);
    return { year, path, cached: true, bytes: existing.size };
  }

  const session = process.env.AOC_SESSION?.trim();
  if (!session) {
    throw new Error(
      "Missing AOC_SESSION environment variable. Copy `.env.example` to `.env` and add your Advent of Code `session` cookie.",
    );
  }

  const userAgent =
    process.env.AOC_USER_AGENT?.trim() ||
    "AdventOfCode2026-BunFramework (personal local script)";

  const url = `https://adventofcode.com/${year}/day/${day}/input`;
  const fetchFn = options.fetchFn ?? fetch;

  const response = await fetchFn(url, {
    headers: {
      Cookie: `session=${session}`,
      "User-Agent": userAgent,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        `Puzzle input for ${year} Day ${day} is not available yet (HTTP 404).`,
      );
    }
    if (response.status === 400 || response.status === 500) {
      throw new Error(
        `Failed to fetch ${year} Day ${day} (HTTP ${response.status}). Your AOC_SESSION cookie may be invalid or expired.`,
      );
    }
    throw new Error(
      `Failed to fetch ${year} Day ${day}: HTTP ${response.status} ${response.statusText}`,
    );
  }

  const body = await response.text();
  if (body.startsWith("Puzzle inputs differ by user")) {
    throw new Error(
      "Advent of Code rejected the session cookie (received anonymous prompt). Update AOC_SESSION in `.env`.",
    );
  }

  await mkdir(dirname(path), { recursive: true });
  const bytes = await Bun.write(path, body);

  return { year, path, cached: false, bytes };
}
