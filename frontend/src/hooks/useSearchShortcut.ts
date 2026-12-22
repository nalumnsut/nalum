import { useEffect } from "react";

/** Ctrl/Cmd+K opens the global search from anywhere in the dashboard. */
export const useSearchShortcut = (open: (value: boolean) => void) => {
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [open]);
};
