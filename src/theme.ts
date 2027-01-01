type Theme = "light" | "dark";

// The inline script in index.html reads the same key.
const STORAGE_KEY = "concats:theme";

const root = document.documentElement;
const button = document.getElementById("theme") as HTMLButtonElement;
const deviceIsDark = matchMedia("(prefers-color-scheme: dark)");

const deviceTheme = (): Theme => (deviceIsDark.matches ? "dark" : "light");
const currentTheme = () => (root.dataset.theme as Theme | undefined) ?? deviceTheme();

function render() {
  const dark = currentTheme() === "dark";
  // The icon shows the theme you'd switch to.
  button.querySelector(".moon")!.toggleAttribute("hidden", dark);
  button.querySelector(".sun")!.toggleAttribute("hidden", !dark);
  button.ariaLabel = button.title = `Switch to ${dark ? "light" : "dark"} mode`;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = dark ? "#333745" : "#c7efcf";
  }
}

button.addEventListener("click", () => {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  // Choosing the device's own theme goes back to following the device.
  const followDevice = next === deviceTheme();
  if (followDevice) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (followDevice) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* Storage is unavailable, so the choice lasts until the page closes. */
  }
  render();
});

deviceIsDark.addEventListener("change", render);
render();
