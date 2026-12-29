import { useState } from "react";
import { THEMES } from "../constants";
import type { Theme } from "../types";

const STORAGE_KEY = "vault_theme";

const savedTheme = () =>
  THEMES[localStorage.getItem(STORAGE_KEY) ?? ""] ?? THEMES.red;

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(savedTheme);

  const changeTheme = (next: Theme) => {
    setTheme(next);
    localStorage.setItem(STORAGE_KEY, next.id);
  };

  return { theme, changeTheme };
};
