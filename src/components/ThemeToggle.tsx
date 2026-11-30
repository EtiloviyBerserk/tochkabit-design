import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";
const preferenceKey = "tochkabit:theme";
function systemTheme(): Theme { return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
function savedTheme(): Theme | null {
  try { const value = localStorage.getItem(preferenceKey); return value === "light" || value === "dark" ? value : null; } catch { return null; }
}
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#191b20" : "#ffffff");
  }, [theme]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => { if (!savedTheme()) setTheme(systemTheme()); };
    const sync = (event: StorageEvent) => { if (event.key === preferenceKey || event.key === null) setTheme(savedTheme() || systemTheme()); };
    media.addEventListener("change", followSystem);
    window.addEventListener("storage", sync);
    return () => { media.removeEventListener("change", followSystem); window.removeEventListener("storage", sync); };
  }, []);
  const label = theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему";
  return <button type="button" className="theme-toggle" aria-label={label} title={label} aria-pressed={theme === "dark"} onClick={() => {
    const next = theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(preferenceKey, next); } catch { /* Theme still works when browser storage is unavailable. */ }
    setTheme(next);
  }}>{theme === "dark" ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}</button>;
}
