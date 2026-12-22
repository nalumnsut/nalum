import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  CircleCheck,
  Copy,
  Download,
  EllipsisVertical,
  ExternalLink,
  Share,
  SquarePlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { chromeIntentUrl, getInAppBrowser, getPlatform, isIOSSafari, openInstalledAppUrl } from "@/lib/pwa";
import { trackEvent } from "@/lib/analytics";

// How long to wait for Chrome's install prompt before showing manual steps.
const PROMPT_WAIT_MS = 3000;

const Step = ({ n, children }: { n: number; children: ReactNode }) => (
  <li className="flex gap-3 items-start">
    <span className="flex-none w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center">
      {n}
    </span>
    <span className="pt-0.5 text-[15px] leading-relaxed">{children}</span>
  </li>
);

const Inline = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1 font-semibold whitespace-nowrap">{children}</span>
);

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="w-full rounded-2xl bg-white border border-black/5 shadow-sm p-5 sm:p-6">
    <h2 className="text-lg font-semibold mb-4">{title}</h2>
    {children}
  </section>
);

const CopyLinkButton = () => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older in-app browsers block the clipboard API.
      const field = document.createElement("textarea");
      field.value = url;
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      if (!ok) {
        toast.error("Couldn't copy. Press and hold the address bar to copy the link.");
        return;
      }
    }
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="outline" className="w-full h-12 text-base" onClick={copy}>
      {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
      {copied ? "Copied" : "Copy link"}
    </Button>
  );
};

const InAppBrowserCard = ({ app, platform }: { app: string; platform: string }) => (
  <Card title={`Open this page in ${platform === "ios" ? "Safari" : "Chrome"}`}>
    <p className="text-[15px] text-muted-foreground mb-4">
      You opened this link inside {app}, which can't install apps.
    </p>
    {platform === "android" ? (
      <div className="space-y-3">
        <Button asChild className="w-full h-12 text-base">
          <a href={chromeIntentUrl()} onClick={() => trackEvent("pwa_open_in_chrome", { from: app })}>
            <ExternalLink className="w-5 h-5" />
            Open in Chrome
          </a>
        </Button>
        <CopyLinkButton />
      </div>
    ) : (
      <>
        <ol className="space-y-3 mb-5">
          <Step n={1}>
            Tap <Inline>•••</Inline> or <Inline><Share className="w-4 h-4" /> Share</Inline> in {app}
          </Step>
          <Step n={2}>
            Choose <Inline>Open in Safari</Inline> (or <Inline>Open in browser</Inline>)
          </Step>
        </ol>
        <p className="text-sm text-muted-foreground mb-3">No such option? Copy the link and paste it into Safari.</p>
        <CopyLinkButton />
      </>
    )}
  </Card>
);

const AndroidCard = ({
  canPrompt,
  onInstall,
}: {
  canPrompt: boolean;
  onInstall: () => void;
}) => {
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), PROMPT_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  if (canPrompt) {
    return (
      <Card title="Install on your phone">
        <Button className="w-full h-14 text-lg" onClick={onInstall}>
          <Download className="w-5 h-5" />
          Install app
        </Button>
        <p className="text-sm text-muted-foreground mt-3 text-center">Free, takes a few seconds, no Play Store needed.</p>
      </Card>
    );
  }

  if (!waited) {
    return (
      <Card title="Install on your phone">
        <div className="h-14 rounded-md bg-surface-container animate-pulse" aria-label="Getting the app ready" />
      </Card>
    );
  }

  return (
    <Card title="Install on your phone">
      <ol className="space-y-3 mb-5">
        <Step n={1}>
          Tap the <Inline><EllipsisVertical className="w-4 h-4" /> menu</Inline> in your browser
        </Step>
        <Step n={2}>
          Tap <Inline>Install app</Inline> or <Inline>Add to Home screen</Inline>
        </Step>
        <Step n={3}>
          Tap <Inline>Install</Inline> to confirm
        </Step>
      </ol>
      <p className="text-sm text-muted-foreground mb-3">
        Don't see it? Open this page in Chrome and try again.
      </p>
      <Button asChild variant="outline" className="w-full h-12 text-base">
        <a href={chromeIntentUrl()} onClick={() => trackEvent("pwa_open_in_chrome", { from: "android_fallback" })}>
          <ExternalLink className="w-5 h-5" />
          Open in Chrome
        </a>
      </Button>
    </Card>
  );
};

const IOSCard = () => {
  const safari = isIOSSafari();

  return (
    <Card title="Add to your Home Screen">
      <ol className="space-y-3">
        <Step n={1}>
          Tap <Inline><Share className="w-4 h-4" /> Share</Inline>{" "}
          {safari ? "at the bottom of Safari (top right on iPad)" : "in the address bar"}
        </Step>
        <Step n={2}>
          Scroll down and tap <Inline><SquarePlus className="w-4 h-4" /> Add to Home Screen</Inline>
        </Step>
        <Step n={3}>
          Keep <Inline>Open as Web App</Inline> on if you see it, then tap <Inline>Add</Inline>
        </Step>
        <Step n={4}>Open NALUM from your Home Screen and sign in</Step>
      </ol>
      {!safari && (
        <p className="text-sm text-muted-foreground mt-4">
          Not working? Open this page in Safari instead. Older iPhones can only add apps from Safari.
        </p>
      )}
    </Card>
  );
};

const DesktopCard = ({ canPrompt, onInstall }: { canPrompt: boolean; onInstall: () => void }) => (
  <Card title="Get the app on your phone">
    <div className="flex flex-col items-center text-center">
      <img
        src="/install-qr.svg"
        alt="QR code linking to alumni.nsut.ac.in/install"
        className="w-48 h-48 rounded-lg bg-white"
      />
      <p className="text-[15px] text-muted-foreground mt-3">
        Scan with your phone's camera, or open <span className="font-semibold text-foreground">alumni.nsut.ac.in/install</span> on
        your phone.
      </p>
      {canPrompt && (
        <Button variant="outline" className="mt-5 h-11" onClick={onInstall}>
          <Download className="w-4 h-4" />
          Install on this computer
        </Button>
      )}
    </div>
  </Card>
);

const InstalledCard = ({ justInstalled, platform }: { justInstalled: boolean; platform: string }) => {
  if (!justInstalled) {
    return (
      <Card title="You already have the app">
        <div className="flex items-start gap-3 mb-5">
          <CircleCheck className="w-6 h-6 flex-none text-green-600" />
          <p className="text-[15px] text-muted-foreground">You're using the installed NALUM app.</p>
        </div>
        <Button asChild className="w-full h-12 text-base">
          <Link to="/dashboard">Go to dashboard</Link>
        </Button>
      </Card>
    );
  }

  return (
    <Card title="NALUM is installed">
      <div className="flex items-start gap-3 mb-5">
        <CircleCheck className="w-6 h-6 flex-none text-green-600" />
        <p className="text-[15px] text-muted-foreground">
          {platform === "android"
            ? "Open it now, or any time from your home screen."
            : "Open NALUM from your home screen or app drawer and sign in."}
        </p>
      </div>
      {platform === "android" && (
        <>
          <Button asChild className="w-full h-14 text-lg">
            <a href={openInstalledAppUrl()} onClick={() => trackEvent("pwa_open_app_click", { platform })}>
              <ExternalLink className="w-5 h-5" />
              Open NALUM
            </a>
          </Button>
          <p className="text-sm text-muted-foreground mt-3 text-center">
            Opened in the browser instead? Tap <Inline><EllipsisVertical className="w-4 h-4" /></Inline> then{" "}
            <Inline>Open in app</Inline>, or use the icon on your home screen.
          </p>
        </>
      )}
    </Card>
  );
};

const Install = () => {
  const { canPrompt, isStandalone, installed, triggerInstall } = usePWAInstall({ ignoreCooldown: true });
  const platform = getPlatform();
  const inAppBrowser = getInAppBrowser();

  useEffect(() => {
    document.title = "Install the app · NSUT Alumni Network";
    trackEvent("pwa_install_page_view", { platform, in_app_browser: inAppBrowser ?? "none", standalone: isStandalone });
    // Logged once per visit; the values don't change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInstall = async () => {
    trackEvent("pwa_install_click", { platform });
    const accepted = await triggerInstall();
    trackEvent(accepted ? "pwa_install_accepted" : "pwa_install_dismissed", { platform });
  };

  let card: ReactNode;
  if (isStandalone || installed) {
    card = <InstalledCard justInstalled={installed && !isStandalone} platform={platform} />;
  } else if (inAppBrowser && platform !== "desktop") {
    card = <InAppBrowserCard app={inAppBrowser} platform={platform} />;
  } else if (platform === "android") {
    card = <AndroidCard canPrompt={canPrompt} onInstall={handleInstall} />;
  } else if (platform === "ios") {
    card = <IOSCard />;
  } else {
    card = <DesktopCard canPrompt={canPrompt} onInstall={handleInstall} />;
  }

  return (
    <main className="min-h-screen bg-surface text-foreground px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-md flex flex-col items-center gap-6">
        <div className="flex flex-col items-center text-center">
          <img
            src="/icons/maskable-192x192.png"
            alt=""
            className="w-20 h-20 rounded-[22px] shadow-md bg-white"
          />
          <h1 className="text-2xl font-bold mt-4">NALUM</h1>
          <p className="text-muted-foreground">NSUT Alumni Network</p>
          <p className="text-[15px] mt-3 max-w-xs">
            Install the app for messages, events and alumni updates, right from your home screen.
          </p>
        </div>

        {card}

        {!isStandalone && platform !== "desktop" && (
          <p className="text-sm text-muted-foreground text-center px-2">
            You'll sign in once inside the app. Notifications can be turned on from the app after you sign in.
          </p>
        )}

        <Link to="/" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Continue to the website
        </Link>
      </div>
    </main>
  );
};

export default Install;
