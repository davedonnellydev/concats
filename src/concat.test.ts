import { describe, expect, it } from "vitest";
import { concat } from "./concat";

const custom = { prefix: "<", suffix: ">", delimiter: "; " };
const run = (text: string, format: Parameters<typeof concat>[1]) => concat(text, format, custom);

describe("concat", () => {
  it("builds an IN list", () => {
    expect(run("A-1\nB-2", "in")).toEqual({ count: 2, result: "IN ('A-1','B-2')" });
  });

  it("builds a linked issues query", () => {
    expect(run("A-1\nB-2", "linked").result).toBe(
      "(issue in linkedIssues('A-1') OR issue in linkedIssues('B-2'))",
    );
  });

  it("strips stray characters from issue keys", () => {
    expect(run(" 'A-1',\r\n*\r\n\"B-2\" ", "linked")).toEqual({
      count: 2,
      result: "(issue in linkedIssues('A-1') OR issue in linkedIssues('B-2'))",
    });
  });

  it("applies a custom prefix, suffix and delimiter", () => {
    expect(run("a\nb", "custom").result).toBe("<a>; <b>");
  });

  it.each([
    ["in", "IN ('a','b')"],
    ["linked", "(issue in linkedIssues('a') OR issue in linkedIssues('b'))"],
    ["custom", "<a>; <b>"],
  ] as const)("ignores leading, trailing and repeated blank lines (%s)", (format, expected) => {
    expect(run("\n\na\n\n  b\n\n", format)).toEqual({ count: 2, result: expected });
  });

  it.each(["in", "linked", "custom"] as const)("returns nothing for an empty list (%s)", (format) => {
    expect(run(" \n ", format)).toEqual({ count: 0, result: "" });
  });
});
