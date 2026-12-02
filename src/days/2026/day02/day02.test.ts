import { testDay } from "@/framework/test-harness";
import * as day02 from "./index";

testDay(2, day02, {
  year: 2026,
  examples: [
    {
      input: { file: "example.txt" },
      part1: 16,
      part2: undefined,
    },
    {
      input: "roygbv",
      part1: 11,
    },
    {
      input: "vbgyor",
      part1: 30,
    },
    {
      input: "vvvvvv",
      part1: 35
    },
    {
      input: "rybryb",
      part2: 32
    },
    {
      input: "groovyyoyo",
      part2: 55
    },
    {
      input: "roygbvroygbvroygbv",
      part2: 103
    }
  ],
  expected: {
    part1: undefined,
    part2: undefined,
  },
});
