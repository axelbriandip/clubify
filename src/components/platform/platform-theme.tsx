"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Moon, Sun } from "lucide-react";
import { ClubifyLogo } from "@/components/ClubifyLogo";
import { cn } from "@/lib/utils";

export type PlatformThemeMode = "light" | "dark";

const PLATFORM_THEME_STORAGE_KEY = "clubify_public_theme";

type PlatformThemeContextValue = {
  theme: PlatformThemeMode;
  toggleTheme: () => void;
};

const PlatformThemeContext = createContext<PlatformThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function usePlatformTheme() {
  return useContext(PlatformThemeContext);
}

export function PlatformThemeProvider({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [theme, setTheme] = useState<PlatformThemeMode>("light");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(PLATFORM_THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light") {
        setTheme(stored);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: PlatformThemeMode = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(PLATFORM_THEME_STORAGE_KEY, next);
      } catch {
        // noop
      }
      return next;
    });
  }, []);

  return (
    <PlatformThemeContext.Provider value={{ theme, toggleTheme }}>
      <div
        data-platform-theme={theme}
        className={cn("platform-theme-root", className)}
      >
        {children}
      </div>
    </PlatformThemeContext.Provider>
  );
}

export function PlatformThemeToggle({
  lightLabel,
  darkLabel,
  className,
}: {
  lightLabel: string;
  darkLabel: string;
  className?: string;
}) {
  const { theme, toggleTheme } = usePlatformTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? lightLabel : darkLabel}
      title={isDark ? lightLabel : darkLabel}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--plat-border)] bg-[var(--plat-surface)] text-[var(--plat-fg)] transition-colors hover:bg-[var(--plat-surface-alt)]",
        className
      )}
    >
      {isDark ? (
        <Sun className="size-4 text-[#F4811F]" aria-hidden="true" />
      ) : (
        <Moon className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}

export function PlatformLogo({
  layout = "full",
  className,
  forceVariant,
}: {
  layout?: "full" | "isotype";
  className?: string;
  forceVariant?: "color" | "white";
}) {
  const { theme } = usePlatformTheme();
  const variant = forceVariant ?? (theme === "dark" ? "white" : "color");
  return <ClubifyLogo variant={variant} layout={layout} className={className} />;
}
