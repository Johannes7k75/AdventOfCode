import { styleText } from "node:util";

export const color = {
  bold: (s: string) => styleText("bold", s),
  dim: (s: string) => styleText("dim", s),
  red: (s: string) => styleText("red", s),
  green: (s: string) => styleText("green", s),
  yellow: (s: string) => styleText("yellow", s),
  cyan: (s: string) => styleText("cyan", s),
};

// Strip CSI ANSI escape sequences before measuring display width.
const ANSI_REGEX = /\x1b\[[0-9;]*m/g;

export function stripAnsi(text: string): string {
  return text.replace(ANSI_REGEX, "");
}

export function visibleLength(text: string): number {
  return stripAnsi(text).length;
}

function padCell(text: string, width: number, align: "left" | "right"): string {
  const pad = Math.max(0, width - visibleLength(text));
  return align === "right" ? " ".repeat(pad) + text : text + " ".repeat(pad);
}

export function renderTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  alignments: readonly ("left" | "right")[] = [],
): string {
  const colCount = headers.length;
  const widths = headers.map((h) => visibleLength(h));

  for (const row of rows) {
    for (let i = 0; i < colCount; i++) {
      const len = visibleLength(row[i] ?? "");
      if (len > (widths[i] ?? 0)) {
        widths[i] = len;
      }
    }
  }

  const border = (left: string, mid: string, right: string) =>
    left + widths.map((w) => "─".repeat(w + 2)).join(mid) + right;

  const formatRow = (cells: readonly string[], isHeader = false) => {
    const formatted = widths.map((w, i) => {
      const cell = cells[i] ?? "";
      const align = isHeader ? "left" : (alignments[i] ?? "left");
      const padded = padCell(cell, w, align);
      return isHeader ? color.bold(padded) : padded;
    });
    return `│ ${formatted.join(" │ ")} │`;
  };

  const lines: string[] = [
    border("┌", "┬", "┐"),
    formatRow(headers, true),
    border("├", "┼", "┤"),
    ...rows.map((row) => formatRow(row)),
    border("└", "┴", "┘"),
  ];

  return lines.join("\n");
}
