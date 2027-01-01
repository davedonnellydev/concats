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
  await load();
});

it("updates the result as you type", () => {
  type("#input", "A\nB");
  expect(result()).toBe("IN ('A','B')");
  expect($("#count").textContent).toBe("2 items");
});

it("remembers the chosen format between visits", async () => {
  $("[value=custom]").click();
  type("[name=delimiter]", " | ");
  await load();
  type("#input", "A\nB");
  expect(result()).toBe("A | B");
});

it("copies the result", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  type("#input", "A");
  $("#copy").click();
  await vi.waitFor(() => expect($("#status").textContent).toBe("Copied"));
  expect(writeText).toHaveBeenCalledWith("IN ('A')");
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
