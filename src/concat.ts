export type Format = "in" | "linked" | "custom";

export interface CustomOptions {
  prefix: string;
  suffix: string;
  delimiter: string;
}

/** Splits on any whitespace and drops the gaps, so blank lines never become items. */
export function parseItems(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

/** Issue keys only contain letters, digits and hyphens; anything else is pasted noise. */
function parseIssueKeys(text: string): string[] {
  return parseItems(text)
    .map((item) => item.replace(/[^A-Za-z0-9-]/g, ""))
    .filter(Boolean);
}

export function concat(
  text: string,
  format: Format,
  custom: CustomOptions,
): { count: number; result: string } {
  const items = format === "linked" ? parseIssueKeys(text) : parseItems(text);
  return { count: items.length, result: items.length ? join(items, format, custom) : "" };
}

function join(items: string[], format: Format, custom: CustomOptions): string {
  switch (format) {
    case "in":
      return `IN (${items.map((item) => `'${item}'`).join(",")})`;
    case "linked":
      return `(${items.map((item) => `issue in linkedIssues('${item}')`).join(" OR ")})`;
    case "custom":
      return items
        .map((item) => custom.prefix + item + custom.suffix)
        .join(custom.delimiter);
  }
}
