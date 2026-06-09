import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem("docstream_theme") === "dark");

  useEffect(() => {
    localStorage.setItem("docstream_theme", dark ? "dark" : "light");
    const root = document.documentElement;
    if (dark) {
      root.style.setProperty("--bg-primary",    "#0F172A");
      root.style.setProperty("--bg-secondary",  "#1E293B");
      root.style.setProperty("--card-bg",       "#1E293B");
      root.style.setProperty("--border",        "#334155");
      root.style.setProperty("--text-primary",  "#F1F5F9");
      root.style.setProperty("--text-secondary","#94A3B8");
      root.style.setProperty("--page-bg",       "#0F172A");
    } else {
      root.style.setProperty("--bg-primary",    "#ffffff");
      root.style.setProperty("--bg-secondary",  "#F9FAFB");
      root.style.setProperty("--card-bg",       "#ffffff");
      root.style.setProperty("--border",        "#E5E7EB");
      root.style.setProperty("--text-primary",  "#111827");
      root.style.setProperty("--text-secondary","#6B7280");
      root.style.setProperty("--page-bg",       "#F9FAFB");
    }
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark(d => !d) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() { return useContext(ThemeContext); }
