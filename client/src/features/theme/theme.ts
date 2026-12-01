import { createContext, useContext } from "react";

// A mesma chave é lida pelo script do index.html
export const THEME_STORAGE_KEY = "studyhub-theme";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const isTheme = (value: unknown): value is Theme =>
  (THEMES as readonly unknown[]).includes(value);

type ThemeContextValue = {
  /** O que o usuário escolheu. */
  theme: Theme;
  /** O que está na tela: `system` já resolvido. */
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme precisa estar dentro do ThemeProvider");
  return context;
}
