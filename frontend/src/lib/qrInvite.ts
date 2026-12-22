const INVITE_STORAGE_KEY = "inviteToken";
const INVITE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

interface StoredInvite {
  token: string;
  expiresAt: number;
}

function readStoredInvite(): string | null {
  try {
    const raw = localStorage.getItem(INVITE_STORAGE_KEY);
    if (raw) {
      // Support both structured JSON ({ token, expiresAt }) and plain string values
      try {
        const parsed = JSON.parse(raw) as Partial<StoredInvite>;
        if (parsed && typeof parsed.token === "string") {
          if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
            localStorage.removeItem(INVITE_STORAGE_KEY);
            return null;
          }
          const trimmed = parsed.token.trim();
          return trimmed || null;
        }
      } catch {
        const trimmed = raw.trim();
        if (trimmed) return trimmed;
      }
    }

    const legacy = sessionStorage.getItem(INVITE_STORAGE_KEY)?.trim();
    return legacy || null;
  } catch {
    return null;
  }
}

function saveInvite(token: string): void {
  const payload: StoredInvite = {
    token,
    expiresAt: Date.now() + INVITE_TTL_MS,
  };
  try {
    localStorage.setItem(INVITE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Fallback if localStorage is unavailable
  }
  try {
    sessionStorage.setItem(INVITE_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Reads ?invite=<token> from the current URL, saves it in storage,
 * and strips the query param from the address bar so it doesn't leak.
 */
export function captureInviteFromUrl(): string | null {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const invite = params.get("invite")?.trim();

  if (invite) {
    saveInvite(invite);

    // Remove ?invite=... from the URL without reloading the page
    params.delete("invite");
    const newSearch = params.toString();
    const newUrl = `${window.location.pathname}${newSearch ? `?${newSearch}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", newUrl);

    return invite;
  }

  return getInviteToken();
}

export function getInviteToken(): string | null {
  if (typeof window === "undefined") return null;
  return readStoredInvite();
}

export function clearInviteToken(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(INVITE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  try {
    sessionStorage.removeItem(INVITE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
