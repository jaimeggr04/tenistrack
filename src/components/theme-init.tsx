"use client";

import { useLayoutEffect } from "react";

/**
 * Applies a previously-saved manual theme choice as early as possible
 * (useLayoutEffect runs before the browser paints). Without a saved choice,
 * the CSS in globals.css already follows the system preference on its own —
 * this component only has to intervene for the manual-override case.
 */
export function ThemeInit() {
  useLayoutEffect(() => {
    try {
      const stored = localStorage.getItem("tenistrack-theme");
      if (stored === "dark" || stored === "light") {
        document.documentElement.setAttribute("data-theme", stored);
      }
    } catch {
      // localStorage unavailable (private mode, etc.) — system CSS still applies.
    }
  }, []);

  return null;
}
