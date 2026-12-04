import {
  useState,
  useEffect,
  type ReactNode,
} from "react";

import { ConfigProvider, theme } from "antd";
import { ThemeContext } from "./themeContext";

type ThemeProviderProps = {
  children: ReactNode;
};

export default function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("medicore-theme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem(
      "medicore-theme",
      darkMode ? "dark" : "light"
    );

    document.documentElement.style.colorScheme =
      darkMode ? "dark" : "light";
  }, [darkMode]);

  return (
    <ThemeContext.Provider
      value={{ darkMode, setDarkMode }}
    >
      <ConfigProvider
        theme={{
          algorithm: darkMode
            ? theme.darkAlgorithm
            : theme.defaultAlgorithm,

          token: {
            colorPrimary: "#1677ff",
            borderRadius: 8,
            colorBgLayout: darkMode
              ? "#141414"
              : "#f5f7fb",
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}