import { testDay } from "@/framework/test-harness";
import * as day01 from "./index";

testDay(1, day01, {
  year: 2025,
  examples: [
    {
      input: { file: "example.txt" },
      part1: 3,
      part2: 6,
    },
  ],
  expected: {
    part1: undefined,
    part2: undefined,
  },
});
