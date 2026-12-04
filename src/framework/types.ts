export type Answer = string | number | bigint;

export type ExampleInput = string | { readonly file: string };

export interface ExampleCase {
  readonly name?: string;
  readonly input: ExampleInput;
  readonly part1?: Answer;
  readonly part2?: Answer;
}

export interface ExpectedAnswers {
  readonly part1?: Answer;
  readonly part2?: Answer;
}

export interface DayModule<TParsed = string> {
  readonly title?: string;
  readonly shareParsed?: boolean;
  readonly parse?: (input: string) => TParsed;
  readonly part1?: (data: TParsed) => Answer | undefined;
  readonly part2?: (data: TParsed) => Answer | undefined;
  readonly expected?: ExpectedAnswers;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface LoadedDay<TParsed = any> {
  readonly year: number;
  readonly day: number;
  readonly title: string;
  readonly module: DayModule<TParsed>;
}

export interface DayTestSpec {
  readonly year?: number;
  /**
   * Path to a YAML test file (relative to `src/days/<year>/dayXX` or absolute).
   * Defaults to auto-loading `test.yml` (or `test.yaml`) if present.
   * Pass `false` to disable YAML auto-loading.
   */
  readonly file?: string | false;
  readonly examples?: readonly ExampleCase[];
  readonly expected?: ExpectedAnswers;
}

export interface YamlTestSpec {
  readonly examples: readonly ExampleCase[];
  readonly expected?: ExpectedAnswers;
}

export interface PartResult {
  readonly answer: Answer | undefined;
  readonly durationMs: number;
  readonly matched?: boolean;
  readonly expected?: Answer;
}

export interface DayRunResult {
  readonly year: number;
  readonly day: number;
  readonly title: string;
  readonly parseMs: number;
  readonly part1?: PartResult;
  readonly part2?: PartResult;
  readonly totalMs: number;
}

export interface BenchMetric {
  readonly runs: number;
  readonly minMs: number;
  readonly medianMs: number;
  readonly p95Ms: number;
  readonly meanMs: number;
}

export interface DayBenchResult {
  readonly year: number;
  readonly day: number;
  readonly title: string;
  readonly parse: BenchMetric;
  readonly part1?: BenchMetric;
  readonly part2?: BenchMetric;
  readonly totalMedianMs: number;
}
