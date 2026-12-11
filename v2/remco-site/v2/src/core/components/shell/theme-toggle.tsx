"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isDark() {
  return document.documentElement.classList.contains("dark");
}

function persistTheme(dark: boolean) {
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
    return true;
  } catch {
    return false;
  }
}

function toggleTheme() {
  const dark = !isDark();
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  persistTheme(dark);
  for (const listener of listeners) listener();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => true);

  return (
    <button
      aria-label="Dark theme"
      aria-pressed={dark}
      className="group/glyph relative size-5 cursor-pointer after:absolute after:-inset-1 after:content-[''] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground"
      onClick={toggleTheme}
      title="Toggle theme"
      type="button"
    >
      <svg
        aria-hidden="true"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="4" />
        <path
          className="origin-[12px_12px] transition-transform duration-[900ms] ease-[cubic-bezier(0.45,0,0.15,1)] [transform-box:view-box] group-hover/glyph:rotate-90 group-focus-visible/glyph:rotate-90"
          d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        />
      </svg>
    </button>
  );
}
