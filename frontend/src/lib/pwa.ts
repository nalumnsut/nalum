// Installable-app (PWA) support shared by the install page and the dashboard prompt.
//
// Chrome fires `beforeinstallprompt` once, early, often before a lazily loaded
// page has mounted. `initPWA()` runs from main.tsx so the event is caught at
// startup and kept here for whichever component wants to show the install sheet.

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Listener = () => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedThisSession = false;
const listeners = new Set<Listener>();

const notify = () => listeners.forEach((listener) => listener());

export const subscribeToInstallState = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getDeferredPrompt = () => deferredPrompt;

export const wasInstalledThisSession = () => installedThisSession;

/** Shows the browser's install sheet. Resolves true when the user accepts. */
export const promptInstall = async (): Promise<boolean> => {
  const event = deferredPrompt;
  if (!event) return false;

  await event.prompt();
  const { outcome } = await event.userChoice;
  // A prompt event can be used only once.
  deferredPrompt = null;
  notify();
  return outcome === "accepted";
};

export const isStandalone = (): boolean =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

export type Platform = "android" | "ios" | "desktop";

export const getPlatform = (): Platform => {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch support gives it away.
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || isIPadOS) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
};

/**
 * Apps that open links in their own browser, where installing is impossible.
 * Android WebViews mark themselves with "; wv)". WhatsApp on Android uses a
 * Chrome Custom Tab, which looks like Chrome, so the install page also falls
 * back to "open in Chrome" when no install prompt arrives.
 */
export const getInAppBrowser = (): string | null => {
  const ua = navigator.userAgent;
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  if (/Snapchat/i.test(ua)) return "Snapchat";
  if (/Twitter/i.test(ua)) return "X";
  if (/Line\//i.test(ua)) return "LINE";
  if (/; wv\)/.test(ua)) return "this app";
  return null;
};

/** On iOS only Safari can add to the home screen before iOS 16.4. */
export const isIOSSafari = (): boolean => {
  const ua = navigator.userAgent;
  return getPlatform() === "ios" && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
};

/** An Android link that opens the current page in Chrome. */
export const chromeIntentUrl = (url: string = window.location.href): string => {
  const { host, pathname, search } = new URL(url);
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`;
};

/**
 * An Android link to a page of this site with no app named, so Android picks
 * the installed NALUM app when there is one instead of staying in Chrome.
 * If Android hands it back to the browser, the page simply opens there.
 */
export const openInstalledAppUrl = (path: string = "/dashboard"): string => {
  const { host, origin } = window.location;
  const fallback = encodeURIComponent(`${origin}${path}`);
  return `intent://${host}${path}#Intent;scheme=https;action=android.intent.action.VIEW;S.browser_fallback_url=${fallback};end`;
};

const registerServiceWorker = () => {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
    console.error("Service worker registration failed:", error);
  });
};

let initialised = false;

export const initPWA = () => {
  if (initialised || typeof window === "undefined") return;
  initialised = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // we show our own install button instead
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installedThisSession = true;
    notify();
  });

  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker, { once: true });
  }
};
