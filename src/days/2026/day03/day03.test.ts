import { testDay } from "@/framework/test-harness";
import * as day03 from "./index";

testDay(3, day03, {
  year: 2026,
  examples: [
    {
      name: "extra cases",
      input: [
        "..#...#.",
        ".#.#.#.#",
        "#...#..#",
        ".#.#.#..",
        "..#.#.#.",
        ".#.#.#..",
        "#....#.#",
        "..#...#.",
      ].join("\n"),
      part1: 6,
      part2: 13,
    },
  ],
});
