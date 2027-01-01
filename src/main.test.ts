// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { beforeEach, expect, it, vi } from "vitest";

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

function type(selector: string, value: string) {
  const el = $<HTMLInputElement>(selector);
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

async function load() {
  const html = readFileSync("index.html", "utf8");
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)![1];
  vi.resetModules();
  await import("./main");
}

const result = () => $<HTMLTextAreaElement>("#result").value;

beforeEach(async () => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {} }));
  await load();
});

it("updates the result as you type", () => {
  type("#input", "A\nB");
  expect(result()).toBe("A,B");
  expect($("#count").textContent).toBe("2 items");
  type("[name=start]", "[");
  type("[name=end]", "]");
  expect(result()).toBe("[A,B]");
});

it("fills in the fields from a preset, which can then be edited", () => {
  type("#input", "A\nB");
  $("[data-preset=in]").click();
  expect(result()).toBe("IN ('A','B')");
  expect($("[data-preset=in]").getAttribute("aria-pressed")).toBe("true");
  type("[name=start]", "NOT IN (");
  expect(result()).toBe("NOT IN ('A','B')");
  expect($("[data-preset=in]").getAttribute("aria-pressed")).toBe("false");
});

it("remembers the fields between visits", async () => {
  $("[data-preset=linked]").click();
  type("[name=delimiter]", " AND ");
  await load();
  type("#input", "A\nB");
  expect(result()).toBe("(issue in linkedIssues('A') AND issue in linkedIssues('B'))");
});

it("keeps custom settings saved by the previous version", async () => {
  localStorage.setItem(
    "concats:format",
    JSON.stringify({ format: "custom", prefix: "<", suffix: ">", delimiter: "|" }),
  );
  await load();
  type("#input", "A\nB");
  expect(result()).toBe("<A>|<B>");
});

it("copies the result", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  type("#input", "A");
  $("#copy").click();
  await vi.waitFor(() => expect($("#status").textContent).toBe("Copied"));
  expect(writeText).toHaveBeenCalledWith("A");
});

it("selects the result when copying is blocked", async () => {
  vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error()) } });
  type("#input", "A");
  $("#copy").click();
  await vi.waitFor(() => expect($("#status").textContent).toContain("blocked"));
  expect(document.activeElement).toBe($("#result"));
});

it("clears the list and returns focus to it", () => {
  type("#input", "A");
  $("#clear").click();
  expect(result()).toBe("");
  expect(document.activeElement).toBe($("#input"));
});

it("switches theme, and only saves a choice that differs from the device", () => {
  const root = document.documentElement;
  const shown = () => $("#theme svg:not([hidden])").getAttribute("class");
  expect($("#theme").title).toBe("Switch to dark mode");
  expect(shown()).toBe("moon");
  $("#theme").click();
  expect(root.dataset.theme).toBe("dark");
  expect(localStorage.getItem("concats:theme")).toBe("dark");
  expect($("#theme").title).toBe("Switch to light mode");
  expect(shown()).toBe("sun");
  $("#theme").click();
  expect(root.dataset.theme).toBeUndefined();
  expect(localStorage.getItem("concats:theme")).toBeNull();
});
