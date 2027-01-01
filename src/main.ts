import "./style.css";
import { concat, type Format } from "./concat";

const STORAGE_KEY = "concats:format";
const CUSTOM_FIELDS = ["prefix", "suffix", "delimiter"] as const;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const input = byId<HTMLTextAreaElement>("input");
const result = byId<HTMLTextAreaElement>("result");
const form = byId<HTMLFormElement>("format");
const count = byId("count");
const cat = byId("cat");
const copyButton = byId<HTMLButtonElement>("copy");
const clearButton = byId<HTMLButtonElement>("clear");
const status = byId("status");
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

function readCustom() {
  return {
    prefix: field("prefix").value,
    suffix: field("suffix").value,
    delimiter: field("delimiter").value,
  };
}

function render() {
  const format = field("format").value as Format;
  const output = concat(input.value, format, readCustom());
  result.value = output.result;
  count.textContent = `${output.count} ${output.count === 1 ? "item" : "items"}`;
  cat.style.setProperty("--items", String(output.count));
  copyButton.disabled = !output.result;
  clearButton.disabled = !input.value;
  status.textContent = "";
}

// Storage can be unavailable (private windows, blocked cookies); the tool works without it.
function saveFormat() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ format: field("format").value, ...readCustom() }),
    );
  } catch {
    /* not saved */
  }
}

function restoreFormat() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (["in", "linked", "custom"].includes(saved.format)) field("format").value = saved.format;
    for (const name of CUSTOM_FIELDS) {
      if (typeof saved[name] === "string") field(name).value = saved[name];
    }
  } catch {
    /* keep the defaults */
  }
}

input.addEventListener("input", render);

form.addEventListener("input", () => {
  render();
  saveFormat();
});
form.addEventListener("submit", (event) => event.preventDefault());

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    status.textContent = "Copied";
  } catch {
    result.focus();
    result.select();
    status.textContent = "Your browser blocked copying. The result is selected, so copy it from there.";
  }
});

clearButton.addEventListener("click", () => {
  input.value = "";
  render();
  input.focus();
});

restoreFormat();
render();
