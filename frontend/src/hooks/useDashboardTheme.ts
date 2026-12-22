import { useEffect, useSyncExternalStore } from "react";

/**
 * Dashboard-only colour scheme. The public site is forced light (main.tsx),
 * so this lives outside next-themes: a tiny store persisted to localStorage
 * that DashboardLayout turns into a `.dark` class on <html>.
 */
export type DashboardTheme = "light" | "dark" | "system";

const KEY = "nalum-dashboard-theme";
const listeners = new Set<() => void>();

const read = (): DashboardTheme => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "light" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
};

let current: DashboardTheme = read();

export const setDashboardTheme = (next: DashboardTheme) => {
  current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: keep it for this session only */
  }
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

const subscribeSystem = (l: () => void) => {
  const m = media();
  m.addEventListener("change", l);
  return () => m.removeEventListener("change", l);
};

/** The stored choice plus what it resolves to right now. */
export const useDashboardTheme = () => {
  const theme = useSyncExternalStore(subscribe, () => current);
  const systemDark = useSyncExternalStore(subscribeSystem, () => media().matches);
  const resolved: "light" | "dark" = theme === "system" ? (systemDark ? "dark" : "light") : theme;
  return { theme, resolved, setTheme: setDashboardTheme };
};

/** Mount once (DashboardLayout): applies `.dark` to <html> while mounted. */
export const useApplyDashboardTheme = () => {
  const { resolved } = useDashboardTheme();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    return () => root.classList.remove("dark");
  }, [resolved]);
};
