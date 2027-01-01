import "./style.css";
import "./theme";
import { concat, PRESETS, type Wrapping } from "./concat";

const STORAGE_KEY = "concats:format";
const FIELDS = ["start", "prefix", "suffix", "delimiter", "end"] as const;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const input = byId<HTMLTextAreaElement>("input");
const result = byId<HTMLTextAreaElement>("result");
const form = byId<HTMLFormElement>("wrapping");
const count = byId("count");
const cat = byId("cat");
const copyButton = byId<HTMLButtonElement>("copy");
const clearButton = byId<HTMLButtonElement>("clear");
const status = byId("status");
const presetButtons = form.querySelectorAll<HTMLButtonElement>("[data-preset]");
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

function readWrapping(): Wrapping {
  return {
    start: field("start").value,
    prefix: field("prefix").value,
    suffix: field("suffix").value,
    delimiter: field("delimiter").value,
    end: field("end").value,
  };
}

function render() {
  const wrapping = readWrapping();
  const output = concat(input.value, wrapping);
  result.value = output.result;
  count.textContent = `${output.count} ${output.count === 1 ? "item" : "items"}`;
  cat.style.setProperty("--items", String(output.count));
  copyButton.disabled = !output.result;
  clearButton.disabled = !input.value;
  for (const button of presetButtons) {
    const preset = PRESETS[button.dataset.preset!];
    const matches = FIELDS.every((name) => preset[name] === wrapping[name]);
    button.setAttribute("aria-pressed", String(matches));
  }
  status.textContent = "";
}

// Storage can be unavailable (private windows, blocked cookies); the tool works without it.
function saveWrapping() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readWrapping()));
  } catch {
    /* not saved */
  }
}

function restoreWrapping() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    for (const name of FIELDS) {
      if (typeof saved[name] === "string") field(name).value = saved[name];
    }
  } catch {
    /* keep the defaults */
  }
}

input.addEventListener("input", render);

form.addEventListener("input", () => {
  render();
  saveWrapping();
});
for (const button of presetButtons) {
  button.addEventListener("click", () => {
    const preset = PRESETS[button.dataset.preset!];
    for (const name of FIELDS) field(name).value = preset[name];
    render();
    saveWrapping();
  });
}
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

restoreWrapping();
render();
