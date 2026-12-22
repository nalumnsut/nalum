import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "pwa_prompt_last_seen";
const COOLDOWN_DAYS = 30;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface UsePWAInstallReturn {
  canPrompt: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  isWithinCooldown: boolean;
  triggerInstall: () => Promise<boolean>;
  dismiss: () => void;
}

// Module-level store so beforeinstallprompt fired on /signup or /login is not lost
// before DashboardLayout mounts PWAInstallPrompt.
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const subscribers = new Set<(prompt: BeforeInstallPromptEvent | null) => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb(globalDeferredPrompt));
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifySubscribers();
  });

  window.addEventListener("appinstalled", () => {
    globalDeferredPrompt = null;
    notifySubscribers();
  });
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function checkIsIOS(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream
  );
}

function checkWithinCooldown(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const last = localStorage.getItem(STORAGE_KEY);
    if (!last) return false;
    const diff = Date.now() - parseInt(last, 10);
    return diff < COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export const usePWAInstall = (): UsePWAInstallReturn => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => globalDeferredPrompt
  );
  const [dismissed, setDismissed] = useState<boolean>(() => checkWithinCooldown());

  const isStandalone = checkIsStandalone();
  const isIOS = checkIsIOS();

  useEffect(() => {
    const handleUpdate = (prompt: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(prompt);
    };
    subscribers.add(handleUpdate);
    // Sync in case prompt arrived between render and effect
    setDeferredPrompt(globalDeferredPrompt);

    return () => {
      subscribers.delete(handleUpdate);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<boolean> => {
    const promptEvent = deferredPrompt ?? globalDeferredPrompt;
    if (!promptEvent) return false;

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    globalDeferredPrompt = null;
    setDeferredPrompt(null);
    notifySubscribers();
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
    setDismissed(true);
    return outcome === "accepted";
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const canPrompt = !isStandalone && !dismissed && deferredPrompt !== null;

  return {
    canPrompt,
    isStandalone,
    isIOS,
    isWithinCooldown: dismissed,
    triggerInstall,
    dismiss,
  };
};
