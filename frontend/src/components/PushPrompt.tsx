import { useEffect, useState } from "react";
import { BellRing, CircleCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { isStandalone } from "@/lib/pwa";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "push_prompt_dismissed_at";
const SNOOZE_DAYS = 7;
const SHOW_DELAY_MS = 3000;

const snoozed = (): boolean => {
  try {
    const last = Number(localStorage.getItem(STORAGE_KEY));
    return !!last && Date.now() - last < SNOOZE_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

const snooze = () => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Without storage the card simply comes back next time.
  }
};

/**
 * Asks for notifications inside the installed app. iPhones only allow push
 * there, and only after a tap, so this is the main way alumni turn it on.
 * The website keeps its existing prompt in the notification bell.
 */
const PushPrompt = () => {
  const { accessToken } = useAuth();
  const { isSupported, permission, subscribe, sendTest } = usePushNotifications();
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<"ask" | "working" | "enabled">("ask");
  const [testSent, setTestSent] = useState(false);

  const eligible = !!accessToken && isStandalone() && isSupported() && permission === "default" && !snoozed();

  useEffect(() => {
    if (!eligible) return;
    const timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [eligible]);

  if (!visible) return null;

  const close = () => setVisible(false);

  const handleNotNow = () => {
    snooze();
    trackEvent("push_prompt_dismissed");
    close();
  };

  const handleEnable = async () => {
    setState("working");
    trackEvent("push_prompt_enable_click");
    const ok = await subscribe();
    if (ok) {
      setState("enabled");
      trackEvent("push_enabled", { from: "installed_app_prompt" });
      return;
    }
    // Declined in the system dialog, or subscribing failed.
    if (Notification.permission === "denied") {
      close();
      return;
    }
    setState("ask");
    toast.error("Couldn't turn on notifications. Please try again.");
  };

  const handleTest = async () => {
    try {
      const { delaySeconds } = await sendTest();
      setTestSent(true);
      toast.success(`Test notification in ${delaySeconds} seconds. You can close the app to see it arrive.`);
    } catch {
      toast.error("Couldn't send a test right now. Try again in a minute.");
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Turn on notifications"
      className={cn(
        "fixed z-50 left-4 right-4 bottom-24 md:left-auto md:right-6 md:bottom-6 md:w-96",
        "rounded-2xl bg-white border border-black/5 shadow-2xl p-4"
      )}
    >
      {state === "enabled" ? (
        <>
          <div className="flex items-start gap-3">
            <CircleCheck className="h-6 w-6 flex-none text-green-600" />
            <div className="flex-1">
              <p className="font-semibold">Notifications are on</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                You'll hear about messages, mentions and events, even when the app is closed.
              </p>
            </div>
            <button onClick={close} className="p-1 text-muted-foreground" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={handleTest} disabled={testSent}>
              {testSent ? "Test sent" : "Send a test"}
            </Button>
            <Button className="flex-1" onClick={close}>
              Done
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 flex-none rounded-xl bg-primary/10 flex items-center justify-center">
              <BellRing className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Turn on notifications?</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Get alerted when alumni message you, mention you or post an event.
              </p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="ghost" className="flex-1" onClick={handleNotNow} disabled={state === "working"}>
              Not now
            </Button>
            <Button className="flex-1" onClick={handleEnable} disabled={state === "working"}>
              {state === "working" ? "Turning on…" : "Turn on"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default PushPrompt;
