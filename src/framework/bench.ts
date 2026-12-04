import { withDebugScope } from "../lib/debug.ts";
import type {
  Answer,
  BenchMetric,
  DayBenchResult,
  DayRunResult,
  LoadedDay,
  PartResult,
} from "./types.ts";

export function formatDuration(ms: number): string {
  if (ms < 1) {
    return `${(ms * 1000).toFixed(1)} µs`;
  }
  if (ms < 1000) {
    return `${ms.toFixed(2)} ms`;
  }
  return `${(ms / 1000).toFixed(2)} s`;
}

export function answersEqual(actual: Answer | undefined, expected: Answer): boolean {
  if (actual === undefined) return false;
  if (typeof actual === typeof expected) {
    return actual === expected;
  }
  return String(actual) === String(expected);
}

function nowMs(): number {
  return Bun.nanoseconds() / 1_000_000;
}

export interface RunDayOptions {
  readonly part?: 1 | 2;
  readonly checkExpected?: boolean;
}

export function runDay<TParsed>(
  loaded: LoadedDay<TParsed>,
  rawInput: string,
  options: RunDayOptions = {},
): DayRunResult {
  const { module: mod, year, day, title } = loaded;
  const parseFn = mod.parse ?? ((raw: string) => raw as unknown as TParsed);

  const parseStart = nowMs();
  const parsedForPart1 = parseFn(rawInput);
  const parseMs = nowMs() - parseStart;

  let part1Result: PartResult | undefined;
  let part2Result: PartResult | undefined;

  if (options.part !== 2 && mod.part1) {
    const part1Fn = mod.part1;
    const start = nowMs();
    const answer = withDebugScope(() => part1Fn(parsedForPart1));
    const durationMs = nowMs() - start;

    const expected = options.checkExpected ? mod.expected?.part1 : undefined;
    part1Result = {
      answer,
      durationMs,
      ...(expected !== undefined
        ? { expected, matched: answersEqual(answer, expected) }
        : {}),
    };
  }

  if (options.part !== 1 && mod.part2) {
    const part2Fn = mod.part2;
    // Re-parse outside the Part 2 timer unless shareParsed is enabled so mutations never leak.
    const parsedForPart2 =
      mod.shareParsed || options.part === 2 ? parsedForPart1 : parseFn(rawInput);

    const start = nowMs();
    const answer = withDebugScope(() => part2Fn(parsedForPart2));
    const durationMs = nowMs() - start;

    const expected = options.checkExpected ? mod.expected?.part2 : undefined;
    part2Result = {
      answer,
      durationMs,
      ...(expected !== undefined
        ? { expected, matched: answersEqual(answer, expected) }
        : {}),
    };
  }

  const totalMs =
    parseMs + (part1Result?.durationMs ?? 0) + (part2Result?.durationMs ?? 0);

  return {
    year,
    day,
    title,
    parseMs,
    part1: part1Result,
    part2: part2Result,
    totalMs,
  };
}

export function computeBenchMetric(samplesMs: readonly number[]): BenchMetric {
  if (samplesMs.length === 0) {
    return { runs: 0, minMs: 0, medianMs: 0, p95Ms: 0, meanMs: 0 };
  }

  const sorted = [...samplesMs].sort((a, b) => a - b);
  const runs = sorted.length;
  const minMs = sorted[0]!;
  const mid = Math.floor(runs / 2);
  const medianMs =
    runs % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;

  const p95Idx = Math.min(runs - 1, Math.ceil(runs * 0.95) - 1);
  const p95Ms = sorted[p95Idx]!;

  let sum = 0;
  for (const val of sorted) sum += val;
  const meanMs = sum / runs;

  return { runs, minMs, medianMs, p95Ms, meanMs };
}

function measurePhase(
  fn: () => void,
  runs: number,
  warmup: number,
  maxPhaseMs: number,
  prepare?: () => void,
): BenchMetric {
  for (let i = 0; i < warmup; i++) {
    prepare?.();
    fn();
  }

  const samples: number[] = [];
  const phaseStart = nowMs();

  for (let i = 0; i < runs; i++) {
    prepare?.();
    const start = nowMs();
    fn();
    samples.push(nowMs() - start);
    if (nowMs() - phaseStart >= maxPhaseMs) {
      break;
    }
  }

  return computeBenchMetric(samples);
}

export interface BenchmarkOptions {
  readonly runs?: number;
  readonly warmup?: number;
  readonly maxPhaseMs?: number;
}

export function benchmarkDay<TParsed>(
  loaded: LoadedDay<TParsed>,
  rawInput: string,
  options: BenchmarkOptions = {},
): DayBenchResult {
  const runs = Math.max(1, options.runs ?? 50);
  const warmup = Math.max(0, options.warmup ?? 5);
  const maxPhaseMs = Math.max(10, options.maxPhaseMs ?? 1500);

  const { module: mod, year, title, day } = loaded;
  const parseFn = mod.parse ?? ((raw: string) => raw as unknown as TParsed);

  const parseMetric = measurePhase(
    () => {
      parseFn(rawInput);
    },
    runs,
    warmup,
    maxPhaseMs,
  );

  let sharedData: TParsed | undefined;
  if (mod.shareParsed) {
    sharedData = parseFn(rawInput);
  }

  let part1Metric: BenchMetric | undefined;
  if (mod.part1) {
    const part1Fn = mod.part1;
    let currentData: TParsed = sharedData as TParsed;
    part1Metric = measurePhase(
      () => {
        part1Fn(currentData);
      },
      runs,
      warmup,
      maxPhaseMs,
      mod.shareParsed
        ? undefined
        : () => {
            currentData = parseFn(rawInput);
          },
    );
  }

  let part2Metric: BenchMetric | undefined;
  if (mod.part2) {
    const part2Fn = mod.part2;
    let currentData: TParsed = sharedData as TParsed;
    part2Metric = measurePhase(
      () => {
        part2Fn(currentData);
      },
      runs,
      warmup,
      maxPhaseMs,
      mod.shareParsed
        ? undefined
        : () => {
            currentData = parseFn(rawInput);
          },
    );
  }

  const totalMedianMs =
    parseMetric.medianMs +
    (part1Metric?.medianMs ?? 0) +
    (part2Metric?.medianMs ?? 0);

  return {
    year,
    day,
    title,
    parse: parseMetric,
    part1: part1Metric,
    part2: part2Metric,
    totalMedianMs,
  };
}
