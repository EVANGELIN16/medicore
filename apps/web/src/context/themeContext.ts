import { createContext } from "react";

export type ThemeContextType = {
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
};

export const ThemeContext =
  createContext<ThemeContextType | undefined>(undefined);