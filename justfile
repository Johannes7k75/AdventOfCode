set positional-arguments

# Show available recipes
default:
    @just --list

# Scaffold a new day (e.g. `just new 1`, `just new 2024/1 --title "Title"`)
new *args:
    bun run new "$@"

# Download and cache puzzle input (e.g. `just fetch 1` or `just fetch 2024/1`)
fetch *args:
    bun run fetch "$@"

# Solve a day, a year, or all years (e.g. `just solve 1`, `just solve 2024/1`, `just solve --year 2024`, `just solve --year all`)
solve *args:
    bun run solve "$@"

# Print only the raw answer(s) without table or timing output (e.g. `just answer 2025/1 1`)
answer target part="":
    @bun --silent run src/framework/cli.ts solve "$1" --raw {{ if part != "" { "--part " + part } else { "" } }}

# Run a day against an example file (e.g. `just example 0`, `just example 2024/1`, `just example 1 example2.txt`)
example target *args:
    @target="$1"; shift; bun run solve "$target" --example "$@"

# Benchmark a day, a year, or all years (e.g. `just bench 0`, `just bench --year 2024`, `just bench --year all`)
bench *args:
    bun run bench "$@"

# Run tests (e.g. `just test`, `just test 2026/3 --part 1`, `just test 2026/day03 --part 2,1`)
test *args:
    bun run src/framework/test-cli.ts "$@"

# Watch tests for instant feedback on save (e.g. `just watch 2026/3 --part 2`)
watch *args:
    bun run src/framework/test-cli.ts --watch "$@"

# Run strict TypeScript typecheck
typecheck:
    bun run typecheck

# Run typecheck and full test suite
check:
    bun run check
