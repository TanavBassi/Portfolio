"use client";

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice lasts until the page is closed
  }
};

const PALETTES = ["violet", "stone", "ocean"];
const nextPalette = () => {
  const now = document.documentElement.dataset;
  now.palette = PALETTES[(PALETTES.indexOf(now.palette ?? "") + 1) % PALETTES.length];
  save("look", now.palette);
};
const flipTheme = () => {
  const now = document.documentElement.dataset;
  now.theme = now.theme === "light" ? "dark" : "light";
  save("theme", now.theme);
};

/**
 * Two switches: the colour set (violet, stone with lime, or ocean with red), and
 * light or dark. app/(site)/layout.tsx picks the starting ones before the first paint.
 */
export default function ThemeToggle() {
  return (
    <div className="toggles">
      <button type="button" className="theme swatch" onClick={nextPalette} aria-label="Switch colours">
        <i aria-hidden="true" />
      </button>
      <button type="button" className="theme" onClick={flipTheme} aria-label="Switch between light and dark theme">
        <svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
