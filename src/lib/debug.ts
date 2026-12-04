// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DebugVars = Record<string, any>;

export interface ScopedDebug<TVars extends DebugVars> {
  whenDebug<TResult = void>(fn: (ctx: TVars) => TResult): TResult | undefined;
  whenTest<TResult = void>(fn: (ctx: TVars) => TResult): TResult | undefined;
  getVars(): TVars;
  log(...args: Parameters<typeof console.log>): void;
  info(...args: Parameters<typeof console.info>): void;
  warn(...args: Parameters<typeof console.warn>): void;
  error(...args: Parameters<typeof console.error>): void;
  table(...args: Parameters<typeof console.table>): void;
  dir(...args: Parameters<typeof console.dir>): void;
}

let activeDebugVars: DebugVars | undefined;
let fallbackDebugVars: DebugVars = {};

function parseBoolEnv(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === "") return undefined;
  if (normalized === "1" || normalized === "true" || normalized === "yes") {
    return true;
  }
  if (normalized === "0" || normalized === "false" || normalized === "no") {
    return false;
  }
  return undefined;
}

export function isTest(): boolean {
  const debugOverride = parseBoolEnv(process.env.DEBUG);
  if (debugOverride === false) return false;

  const testOverride = parseBoolEnv(process.env.AOC_TEST ?? process.env.TEST);
  if (testOverride !== undefined) return testOverride;

  return process.env.NODE_ENV === "test";
}

export function isDebug(): boolean {
  const debugOverride = parseBoolEnv(process.env.DEBUG);
  if (debugOverride !== undefined) return debugOverride;

  return isTest();
}

export function getDebugVars<TVars extends DebugVars = DebugVars>(): TVars {
  return (activeDebugVars ?? fallbackDebugVars) as TVars;
}

export function clearDebugVars(): void {
  if (activeDebugVars !== undefined) {
    activeDebugVars = {};
  } else {
    fallbackDebugVars = {};
  }
}

export function withDebugScope<T>(fn: () => T): T {
  const prev = activeDebugVars;
  activeDebugVars = {};
  try {
    return fn();
  } finally {
    activeDebugVars = prev;
  }
}

export function createDebug<TVars extends DebugVars = DebugVars>(
  initial?: TVars | (() => TVars),
): ScopedDebug<TVars> {
  const scoped = new WeakMap<DebugVars, TVars>();

  function getScopedVars(): TVars {
    const store = getDebugVars();
    let vars = scoped.get(store);
    if (vars === undefined) {
      if (typeof initial === "function") {
        vars = initial();
      } else if (initial !== undefined) {
        vars = { ...initial };
      } else {
        vars = {} as TVars;
      }
      scoped.set(store, vars);
    }
    return vars;
  }

  return {
    whenDebug<TResult = void>(fn: (ctx: TVars) => TResult): TResult | undefined {
      if (!isDebug()) return undefined;
      return fn(getScopedVars());
    },
    whenTest<TResult = void>(fn: (ctx: TVars) => TResult): TResult | undefined {
      if (!isTest()) return undefined;
      return fn(getScopedVars());
    },
    getVars(): TVars {
      return getScopedVars();
    },
    log(...args) {
      if (isDebug()) console.log(...args);
    },
    info(...args) {
      if (isDebug()) console.info(...args);
    },
    warn(...args) {
      if (isDebug()) console.warn(...args);
    },
    error(...args) {
      if (isDebug()) console.error(...args);
    },
    table(...args) {
      if (isDebug()) console.table(...args);
    },
    dir(...args) {
      if (isDebug()) console.dir(...args);
    },
  };
}

export function whenDebug<
  TVars extends DebugVars = DebugVars,
  TResult = void,
>(fn: (vars: TVars) => TResult): TResult | undefined {
  if (!isDebug()) return undefined;
  return fn(getDebugVars<TVars>());
}

export function whenTest<
  TVars extends DebugVars = DebugVars,
  TResult = void,
>(fn: (vars: TVars) => TResult): TResult | undefined {
  if (!isTest()) return undefined;
  return fn(getDebugVars<TVars>());
}

export function debugLog(...args: unknown[]): void {
  if (isDebug()) {
    console.log(...args);
  }
}
