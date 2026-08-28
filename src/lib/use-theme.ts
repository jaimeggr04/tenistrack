"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "tenistrack-theme";

function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function currentIsDark(): boolean {
  if (typeof document === "undefined") return false;
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return systemPrefersDark();
}

export function useTheme() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reconciles with the actual (possibly system-driven) theme once the DOM/matchMedia are available
    setIsDark(currentIsDark());
  }, []);

  const toggle = useCallback(() => {
    const next = !currentIsDark();
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    setIsDark(next);
  }, []);

  return { isDark, toggle };
}
