import { describe, expect, it } from "vitest";
import { concat, PRESETS } from "./concat";

const wrapping = { start: "[", prefix: "<", suffix: ">", delimiter: "; ", end: "]" };

describe("concat", () => {
  it("wraps each item, and the whole line once", () => {
    expect(concat("a\nb", wrapping)).toEqual({ count: 2, result: "[<a>; <b>]" });
  });

  it("ignores leading, trailing and repeated blank lines", () => {
    expect(concat("\n\na\r\n\n  b\n\n", wrapping)).toEqual({ count: 2, result: "[<a>; <b>]" });
  });

  it("returns nothing for an empty list", () => {
    expect(concat(" \n ", wrapping)).toEqual({ count: 0, result: "" });
  });

  it.each([
    ["commas", "A-1,B-2"],
    ["in", "IN ('A-1','B-2')"],
    ["linked", "(issue in linkedIssues('A-1') OR issue in linkedIssues('B-2'))"],
  ])("has a preset for %s", (name, expected) => {
    expect(concat("A-1\nB-2", PRESETS[name]).result).toBe(expected);
  });
});
