# Workspace Rules — Advent of Code

## Debugging & Hints Policy
When the user asks why a day's solution is not working (or asks for a test for a missed edge case):

1. **No spoilers or hints**: Do **not** explain the bug, suggest the fix, or drop hints in your chat response, test names, or code comments unless the user explicitly asks for the explanation or fix.
2. **Create a neutral failing test**: Add an example test case to `src/days/<year>/dayXX/dayXX.test.ts` that reproduces the missed case.
   - Use a **neutral** test name (e.g. `"edge cases"` or `"extra cases"`), never a name that describes the bug.
   - Make the test input **non-trivial and multi-case** (multiple entries/ranges/lines) so it cannot be trivially brute-forced in your head.
   - Compute and verify the expected `part1` / `part2` answers carefully.
3. **Do not edit `index.ts`** unless the user explicitly asks you to fix it.
