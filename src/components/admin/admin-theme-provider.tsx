"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Toaster as Sonner } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";

export type AdminThemePreference = "light" | "dark" | "system";
export type ResolvedAdminTheme = "light" | "dark";

const STORAGE_KEY = "clubify-admin-theme";

type AdminThemeContextValue = {
  theme: AdminThemePreference;
  resolvedTheme: ResolvedAdminTheme;
  setTheme: (next: AdminThemePreference) => void;
  mounted: boolean;
};

const AdminThemeContext = createContext<AdminThemeContextValue>({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
  mounted: false,
});

function isAdminThemePreference(value: string | null): value is AdminThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function getSystemTheme(): ResolvedAdminTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyHtmlTheme(resolved: ResolvedAdminTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

function clearHtmlTheme() {
  const root = document.documentElement;
  root.classList.remove("dark");
  root.style.removeProperty("color-scheme");
}

export function AdminThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<AdminThemePreference>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedAdminTheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isAdminThemePreference(stored)) {
      setThemeState(stored);
    }
    setSystemTheme(getSystemTheme());
    setMounted(true);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);

    return () => {
      media.removeEventListener("change", onChange);
      clearHtmlTheme();
    };
  }, []);

  const resolvedTheme: ResolvedAdminTheme = useMemo(() => {
    if (!mounted) return "light";
    return theme === "system" ? systemTheme : theme;
  }, [mounted, theme, systemTheme]);

  useEffect(() => {
    if (!mounted) return;
    applyHtmlTheme(resolvedTheme);
  }, [mounted, resolvedTheme]);

  const setTheme = useCallback((next: AdminThemePreference) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignorar si localStorage está restringido
    }
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, mounted }),
    [theme, resolvedTheme, setTheme, mounted]
  );

  return (
    <AdminThemeContext.Provider value={value}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  return useContext(AdminThemeContext);
}

export function AdminToaster() {
  const { resolvedTheme } = useAdminTheme();

  return (
    <Sonner
      theme={resolvedTheme}
      richColors
      position="top-right"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
    />
  );
}
