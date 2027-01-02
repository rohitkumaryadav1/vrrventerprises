const key = "vrrv-theme";
const root = document.documentElement;
const toggle = document.querySelector("#theme-toggle");
const system = matchMedia("(prefers-color-scheme: dark)");
const valid = value => value === "light" || value === "dark";

function storedTheme() {
  try {
    const value = localStorage.getItem(key);
    return valid(value) ? value : null;
  } catch {
    return null;
  }
}

let preference = storedTheme();

function applyTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = theme;
  toggle.setAttribute("aria-checked", String(dark));
  toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
}

function followSystem() {
  applyTheme(preference || (system.matches ? "dark" : "light"));
}

followSystem();

// A native button provides Enter and Space activation without any custom
// keyboard handler. The switch state describes the current appearance.
toggle.addEventListener("click", () => {
  preference = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem(key, preference); } catch {}
  applyTheme(preference);
});

// Follow the system on first visit and until the visitor makes a choice.
system.addEventListener("change", () => {
  if (!preference) followSystem();
});

// Keep the appearance consistent across this site's open tabs.
window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) {
    preference = storedTheme();
    followSystem();
  }
});
