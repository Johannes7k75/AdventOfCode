import { testDay } from "@/framework/test-harness";
import * as day03 from "./index";

testDay(3, day03, {
  year: 2025,
  examples: [
    {
      input: { file: "example.txt" },
      part1: 357,
      part2: 3121910778619,
    },
    {
      input: "765432100000001",
      part1: 76,
      part2: 765432100001,
    },
    {
      input: "192837465543210",
      part1: 98,
      part2: 987465543210,
    },
    {
      input: "415263748591234",
      part1: 94,
      part2: 563748591234,
    },
    {
      input: "303030303099999",
      part1: 99,
      part2: 333303099999,
    },
  ],
  expected: {
    part1: undefined,
    part2: undefined,
  },
});
