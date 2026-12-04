import { join } from "node:path";
import { testDay } from "@/framework/test-harness";
import * as sampleDay from "../fixtures/sample-day/index";

const yamlFixturePath = join(
  import.meta.dir,
  "..",
  "fixtures",
  "sample-day",
  "test.yml",
);

testDay(
  1,
  {
    ...sampleDay,
    expected: undefined,
  },
  {
    year: 2026,
    file: yamlFixturePath,
  },
);
