import { afterEach, describe, expect, spyOn, test } from "bun:test";
import {
  clearDebugVars,
  createDebug,
  isDebug,
  isTest,
  whenDebug,
  whenTest,
  withDebugScope,
} from "@/lib";

const ORIGINAL_ENV = {
  DEBUG: process.env.DEBUG,
  TEST: process.env.TEST,
  AOC_TEST: process.env.AOC_TEST,
  NODE_ENV: process.env.NODE_ENV,
};

function restoreEnv() {
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

afterEach(() => {
  restoreEnv();
  clearDebugVars();
});

describe("debug / test helpers", () => {
  test("whenTest and whenDebug share variables across callbacks and helper calls", () => {
    withDebugScope(() => {
      interface Vars {
        count: number;
        labels: string[];
      }

      whenTest<Vars>((ctx) => {
        ctx.count = 1;
        ctx.labels = ["start"];
      });

      function helper() {
        whenDebug<Vars>((ctx) => {
          ctx.count += 2;
          ctx.labels.push("helper");
        });
      }

      helper();

      const summary = whenTest<Vars, string>((ctx) => {
        return `${ctx.count}:${ctx.labels.join(",")}`;
      });

      expect(summary).toBe("3:start,helper");
    });
  });

  test("createDebug provides typed ctx across blocks and isolates per scope", () => {
    const dbg = createDebug(() => ({
      maxCells: 0,
      seen: [] as string[],
    }));

    withDebugScope(() => {
      dbg.whenDebug((ctx) => {
        ctx.maxCells = 25;
        ctx.seen.push("a");
      });

      const out = dbg.whenTest((ctx) => {
        const doubled: number = ctx.maxCells * 2;
        return `${doubled}:${ctx.seen.join(",")}`;
      });

      expect(out).toBe("50:a");
    });

    withDebugScope(() => {
      const fresh = dbg.whenDebug((ctx) => `${ctx.maxCells}:${ctx.seen.length}`);
      expect(fresh).toBe("0:0");
    });
  });

  test("withDebugScope isolates variables between scopes", () => {
    withDebugScope(() => {
      whenTest((ctx) => {
        ctx.value = 42;
      });
      expect(whenTest((ctx) => ctx.value)).toBe(42);
    });

    withDebugScope(() => {
      expect(whenTest((ctx) => ctx.value)).toBeUndefined();
    });
  });

  test("dbg.log / console wrappers only execute in debug mode", () => {
    const dbg = createDebug();
    const logSpy = spyOn(console, "log").mockImplementation(() => {});
    const warnSpy = spyOn(console, "warn").mockImplementation(() => {});

    try {
      process.env.AOC_TEST = "0";
      delete process.env.DEBUG;
      dbg.log("hidden");
      dbg.warn("hidden");
      expect(logSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();

      process.env.DEBUG = "1";
      dbg.log("shown", 123);
      dbg.warn("careful");
      expect(logSpy).toHaveBeenCalledWith("shown", 123);
      expect(warnSpy).toHaveBeenCalledWith("careful");
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  test("respects DEBUG and AOC_TEST overrides", () => {
    process.env.AOC_TEST = "0";
    delete process.env.DEBUG;
    expect(isTest()).toBe(false);
    expect(isDebug()).toBe(false);

    let ran = false;
    whenTest(() => {
      ran = true;
    });
    whenDebug(() => {
      ran = true;
    });
    expect(ran).toBe(false);

    process.env.DEBUG = "1";
    expect(isTest()).toBe(false);
    expect(isDebug()).toBe(true);
    expect(whenDebug(() => "ok")).toBe("ok");
    expect(whenTest(() => "ok")).toBeUndefined();

    process.env.AOC_TEST = "1";
    process.env.DEBUG = "0";
    expect(isTest()).toBe(false);
    expect(isDebug()).toBe(false);
  });
});
