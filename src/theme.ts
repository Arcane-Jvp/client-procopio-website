import type { EffectiveTheme, Theme } from "./contexts/theme-core";

const STORAGE_KEY = "theme";
const preference = typeof window === "undefined" ? null : window.matchMedia("(prefers-color-scheme: dark)");
type ThemeSnapshot = { stored: Theme | null; effective: EffectiveTheme };
const listeners = new Set<(snapshot: ThemeSnapshot) => void>();

function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {
    // Storage can be unavailable in restricted browsers.
  }
  return null;
}

function resolveTheme(stored: Theme | null): ThemeSnapshot {
  return { stored, effective: stored === "light" || stored === "dark"
    ? stored : preference?.matches ? "dark" : "light" };
}

let snapshot = resolveTheme(readStoredTheme());

function applyTheme(stored: Theme | null) {
  snapshot = resolveTheme(stored);
  if (typeof document !== "undefined") document.documentElement.dataset.theme = snapshot.effective;
  listeners.forEach((listener) => listener(snapshot));
}

export function setTheme(theme: Theme) {
  const stored = theme === "system" ? null : theme;
  try {
    if (stored === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, stored);
  } catch {
    // Still apply the choice for this session.
  }
  applyTheme(stored);
}

export function subscribe(listener: (snapshot: ThemeSnapshot) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getTheme() {
  return snapshot;
}

preference?.addEventListener("change", () => {
  if (snapshot.stored === null || snapshot.stored === "system") applyTheme(snapshot.stored);
});
applyTheme(snapshot.stored);

declare global {
  interface Window {
    __theme?: { set: typeof setTheme; get: typeof getTheme };
  }
}

if (typeof window !== "undefined") window.__theme = { set: setTheme, get: getTheme };

export default { setTheme, getTheme, subscribe };
