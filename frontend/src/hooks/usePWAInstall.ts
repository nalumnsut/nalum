import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import {
  getDeferredPrompt,
  isIOSSafari,
  isStandalone as detectStandalone,
  promptInstall,
  subscribeToInstallState,
  wasInstalledThisSession,
} from "@/lib/pwa";

const STORAGE_KEY = "pwa_prompt_last_seen";
const COOLDOWN_DAYS = 30;

interface UsePWAInstallOptions {
  /** Skip the "dismissed recently" check, e.g. on the /install page. */
  ignoreCooldown?: boolean;
}

interface UsePWAInstallReturn {
  canPrompt: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  isWithinCooldown: boolean;
  installed: boolean;
  triggerInstall: () => Promise<boolean>;
  dismiss: () => void;
}

const readLastSeen = (): number | null => {
  try {
    const last = localStorage.getItem(STORAGE_KEY);
    return last ? parseInt(last, 10) : null;
  } catch {
    return null;
  }
};

const markSeen = () => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage can be unavailable (private mode); the prompt just shows again.
  }
};

const isWithinCooldown = (): boolean => {
  const last = readLastSeen();
  if (!last) return false;
  return Date.now() - last < COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
};

export const usePWAInstall = ({ ignoreCooldown = false }: UsePWAInstallOptions = {}): UsePWAInstallReturn => {
  const deferredPrompt = useSyncExternalStore(subscribeToInstallState, getDeferredPrompt);
  const installed = useSyncExternalStore(subscribeToInstallState, wasInstalledThisSession);
  const [dismissed, setDismissed] = useState(() => !ignoreCooldown && isWithinCooldown());
  const [isStandalone, setIsStandalone] = useState(detectStandalone);

  useEffect(() => {
    const query = window.matchMedia("(display-mode: standalone)");
    const update = () => setIsStandalone(detectStandalone());
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const canPrompt = !!deferredPrompt && !isStandalone && !dismissed;
  const isIOS = isIOSSafari();

  const triggerInstall = useCallback(async (): Promise<boolean> => {
    const accepted = await promptInstall();
    markSeen();
    return accepted;
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
    markSeen();
  }, []);

  return {
    canPrompt,
    isStandalone,
    isIOS,
    isWithinCooldown: dismissed,
    installed,
    triggerInstall,
    dismiss,
  };
};
