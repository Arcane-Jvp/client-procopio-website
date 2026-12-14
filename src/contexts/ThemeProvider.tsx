import { useMemo, useState, useEffect, type ReactNode } from "react";
import { ThemeContext } from "./theme-core";
import theme from "../theme";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState(theme.getTheme);

  useEffect(() => {
    const unsubscribe = theme.subscribe(setSnapshot);
    setSnapshot(theme.getTheme());
    return unsubscribe;
  }, []);

  const value = useMemo(() => ({
    ...snapshot,
    setTheme: theme.setTheme,
    toggle: () => theme.setTheme(theme.getTheme().effective === "dark" ? "light" : "dark"),
  }), [snapshot]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
