import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  formatDay,
  getDayDir,
  getDefaultYear,
  validateDay,
  validateYear,
} from "./io.ts";
import type { DayModule, LoadedDay } from "./types.ts";

export interface LoadDayOptions {
  readonly year?: number;
  readonly rootDir?: string;
}

export interface DiscoverOptions {
  readonly year?: number | "all";
  readonly rootDir?: string;
}

function isDayModule(value: unknown): value is DayModule<unknown> {
  return typeof value === "object" && value !== null;
}

export async function loadDay(
  day: number,
  options: LoadDayOptions = {},
): Promise<LoadedDay> {
  validateDay(day);
  const year = validateYear(options.year ?? getDefaultYear());
  const rootDir = options.rootDir ?? process.cwd();
  const padded = formatDay(day);
  const entryPath = join(getDayDir(day, { year, rootDir }), "index.ts");

  if (!existsSync(entryPath)) {
    const target = year === getDefaultYear() ? String(day) : `${year}/${day}`;
    throw new Error(
      `${year} Day ${padded} not found at ${entryPath}. Run \`just new ${target}\` (or \`bun run new ${target}\`) to create it.`,
    );
  }

  const imported = (await import(pathToFileURL(entryPath).href)) as unknown;
  if (!isDayModule(imported)) {
    throw new Error(`Invalid module exports in ${entryPath}.`);
  }

  const title =
    typeof imported.title === "string" && imported.title.trim().length > 0
      ? imported.title.trim()
      : `Day ${padded}`;

  return {
    year,
    day,
    title,
    module: imported,
  };
}

export async function discoverDays(
  options: DiscoverOptions = {},
): Promise<LoadedDay[]> {
  const rootDir = options.rootDir ?? process.cwd();
  const daysRoot = join(rootDir, "src", "days");
  if (!existsSync(daysRoot)) {
    return [];
  }

  const entries: Array<{ year: number; day: number }> = [];

  if (options.year === "all") {
    const glob = new Bun.Glob("[0-9][0-9][0-9][0-9]/day[0-9][0-9]/index.ts");
    for await (const match of glob.scan({ cwd: daysRoot })) {
      const year = Number(match.slice(0, 4));
      const day = Number(match.slice(8, 10));
      if (!Number.isInteger(year) || year < 2015 || year > 2100) continue;
      if (!Number.isInteger(day) || day < 1 || day > 25) continue;
      entries.push({ year, day });
    }
  } else {
    const year = validateYear(options.year ?? getDefaultYear());
    const yearDir = join(daysRoot, String(year));
    if (!existsSync(yearDir)) {
      return [];
    }
    const glob = new Bun.Glob("day[0-9][0-9]/index.ts");
    for await (const match of glob.scan({ cwd: yearDir })) {
      const day = Number(match.slice(3, 5));
      if (!Number.isInteger(day) || day < 1 || day > 25) continue;
      entries.push({ year, day });
    }
  }

  entries.sort((a, b) => a.year - b.year || a.day - b.day);

  const loaded: LoadedDay[] = [];
  for (const entry of entries) {
    loaded.push(await loadDay(entry.day, { year: entry.year, rootDir }));
  }
  return loaded;
}
