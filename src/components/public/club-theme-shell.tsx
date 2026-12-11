"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import { Moon, Sun } from "lucide-react";
import type { ClubThemeMode } from "@/lib/club-logo";
import { cn } from "@/lib/utils";

type ClubThemeContextValue = {
  theme: ClubThemeMode;
  toggleTheme: () => void;
  themeVars?: CSSProperties;
};

const ClubThemeContext = createContext<ClubThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useClubTheme() {
  return useContext(ClubThemeContext);
}

function clubThemeKey(slug: string) {
  return `grex_club_theme:${slug}`;
}

export function ClubThemeProvider({
  slug,
  defaultTheme = "light",
  themeVars,
  className,
  children,
}: {
  slug: string;
  defaultTheme?: ClubThemeMode;
  themeVars: CSSProperties;
  className?: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ClubThemeMode>(defaultTheme);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(clubThemeKey(slug));
      if (stored === "light" || stored === "dark") {
        setTheme(stored);
      } else {
        setTheme(defaultTheme);
      }
    } catch {
      setTheme(defaultTheme);
    }
  }, [slug, defaultTheme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ClubThemeMode = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(clubThemeKey(slug), next);
      } catch {
        // noop
      }
      return next;
    });
  }, [slug]);

  return (
    <ClubThemeContext.Provider value={{ theme, toggleTheme, themeVars }}>
      <div
        style={themeVars}
        data-club-theme={theme}
        className={cn(
          "club-public-root flex min-h-screen flex-col overflow-x-clip bg-[var(--club-canvas)] text-[var(--club-fg)] transition-colors duration-200",
          className
        )}
      >
        {children}
      </div>
    </ClubThemeContext.Provider>
  );
}

export function ClubThemeToggle({
  lightLabel,
  darkLabel,
  className,
}: {
  lightLabel: string;
  darkLabel: string;
  className?: string;
}) {
  const { theme, toggleTheme } = useClubTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? lightLabel : darkLabel}
      title={isDark ? lightLabel : darkLabel}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--club-border)] bg-[var(--club-surface-alt)] text-[var(--club-fg)] transition-colors hover:opacity-85",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
