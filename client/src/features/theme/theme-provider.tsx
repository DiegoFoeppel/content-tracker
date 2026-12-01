import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { isTheme, THEME_STORAGE_KEY, ThemeContext, type Theme } from "./theme";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function subscribeToSystem(onChange: () => void) {
  systemDark.addEventListener("change", onChange);
  return () => systemDark.removeEventListener("change", onChange);
}

// O localStorage pode estar bloqueado pelo navegador; o app segue sem lembrar a escolha
function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState(readStoredTheme);
  const prefersDark = useSyncExternalStore(subscribeToSystem, () => systemDark.matches);
  const resolvedTheme = theme === "system" ? (prefersDark ? "dark" : "light") : theme;

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme]);

  // Mantém as outras abas abertas com o mesmo tema
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) setThemeState(readStoredTheme());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function setTheme(next: Theme) {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Sem armazenamento, a escolha vale só até recarregar
    }
  }

  return <ThemeContext value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext>;
}
