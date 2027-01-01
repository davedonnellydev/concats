export interface Wrapping {
  start: string;
  prefix: string;
  suffix: string;
  delimiter: string;
  end: string;
}

export const PRESETS: Record<string, Wrapping> = {
  commas: { start: "", prefix: "", suffix: "", delimiter: ",", end: "" },
  in: { start: "IN (", prefix: "'", suffix: "'", delimiter: ",", end: ")" },
  linked: {
    start: "(",
    prefix: "issue in linkedIssues('",
    suffix: "')",
    delimiter: " OR ",
    end: ")",
  },
};

/** Splits on any whitespace and drops the gaps, so blank lines never become items. */
function parseItems(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function concat(text: string, wrapping: Wrapping): { count: number; result: string } {
  const { start, prefix, suffix, delimiter, end } = wrapping;
  const items = parseItems(text);
  if (!items.length) return { count: 0, result: "" };
  const joined = items.map((item) => prefix + item + suffix).join(delimiter);
  return { count: items.length, result: start + joined + end };
}
