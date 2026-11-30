"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

type ThemeMode = "light" | "dark" | "auto";
type ResolvedTheme = "light" | "dark";
const THEME_MODE_KEY = "theme-mode";

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark" || value === "auto";
}

function readThemeMode(): ThemeMode {
  try {
    const savedMode = localStorage.getItem(THEME_MODE_KEY);
    if (isThemeMode(savedMode)) return savedMode;

    const legacyDashboardTheme = localStorage.getItem("pensu-dashboard-theme");
    if (legacyDashboardTheme === "light" || legacyDashboardTheme === "dark") {
      return legacyDashboardTheme;
    }

    const legacyTheme = localStorage.getItem("theme");
    if (legacyTheme === "light" || legacyTheme === "dark") return legacyTheme;
  } catch {
    // Storage can be unavailable in private browsing or restricted contexts.
  }
  return "light";
}

function persistThemeMode(mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_MODE_KEY, mode);
  } catch {
    // Keep theme changes functional even when the browser blocks storage.
  }
}

type ThemeContextType = {
  theme: ResolvedTheme; // Resolved theme actually active ("light" or "dark")
  themeMode: ThemeMode; // The configured preference ("light", "dark", or "auto")
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
  const [theme, setTheme] = useState<ResolvedTheme>("light");
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initialMode = readThemeMode();

    const frame = window.requestAnimationFrame(() => {
      setThemeModeState(initialMode);
      setIsInitialized(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    persistThemeMode(themeMode);

    if (themeMode === "auto") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

      const handleChange = () => {
        const resolved = mediaQuery.matches ? "dark" : "light";
        setTheme(resolved);
      };

      const frame = window.requestAnimationFrame(handleChange);

      mediaQuery.addEventListener("change", handleChange);
      return () => {
        window.cancelAnimationFrame(frame);
        mediaQuery.removeEventListener("change", handleChange);
      };
    } else {
      const frame = window.requestAnimationFrame(() =>
        setTheme(themeMode as ResolvedTheme),
      );
      return () => window.cancelAnimationFrame(frame);
    }
  }, [themeMode, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.setAttribute("data-color-scheme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.setAttribute("data-color-scheme", "light");
      }
    }
  }, [theme, isInitialized]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
  };

  const toggleTheme = () => {
    setThemeModeState(theme === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider
      value={{ theme, themeMode, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
