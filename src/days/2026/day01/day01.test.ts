import { testDay } from "@/framework/test-harness";
import * as day01 from "./index";

testDay(1, day01, {
  year: 2026,
  examples: [
    {
      input: { file: "example.txt" },
      part1: 186276,
      part2: 193050,
    },
    {
      name: "extra cases",
      input: [
        "19",
        "11",
        "13",
        "17",
        "23",
        "11",
        "13",
        "19",
        "11",
        "17",
        "13",
        "29",
        "11",
        "17",
        "23",
        "13",
        "11",
        "19",
        "17",
        "13",
        "11",
      ].join("\n"),
      part1: 2431,
      part2: 12673,
    },
  ],
  expected: {
    part1: undefined,
    part2: undefined,
  },
});
