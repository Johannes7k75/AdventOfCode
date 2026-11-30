import { testDay } from "@/framework/test-harness";
import * as day02 from "./index";

testDay(2, day02, {
  year: 2025,
  examples: [
    {
      input: { file: "example.txt" },
      part1: 1227775554,
      part2: 4174379265,
    },
    {
      name: "edge cases",
      input: "3-25,105-125,990-1015,2120-2125,121210-121215",
      part1: 3164,
      part2: 125486,
    },
  ],
  expected: {
    part1: undefined,
    part2: undefined,
  },
});
