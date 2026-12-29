"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem("papertrail.theme", theme);
    } catch {}
  }
  return (
    <button className="icon-button" onClick={toggle} aria-label="Switch between light and dark">
      <Moon className="when-light" size={18} />
      <Sun className="when-dark" size={18} />
    </button>
  );
}
