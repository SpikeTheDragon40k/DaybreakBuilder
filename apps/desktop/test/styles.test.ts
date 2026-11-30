import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("styles.css", () => {
  it("closes every rule (an unclosed one silently drops everything after it)", () => {
    const css = readFileSync(join(import.meta.dirname, "..", "src", "styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const open: number[] = [];
    css.split("\n").forEach((line, i) => {
      for (const ch of line) {
        if (ch === "{") open.push(i + 1);
        else if (ch === "}") open.pop();
      }
    });
    expect(open, `rules opened on these lines are never closed`).toEqual([]);
    expect(css).not.toMatch(/^(<<<<<<<|=======|>>>>>>>)/m);
  });
});
