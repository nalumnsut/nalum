const INVITE_STORAGE_KEY = "inviteToken";

/**
 * Reads ?invite=<token> from the current URL, saves it in sessionStorage,
 * and strips the query param from the address bar so it doesn't leak.
 */
export function captureInviteFromUrl(): string | null {
    const params = new URLSearchParams(window.location.search);
    const invite = params.get("invite")?.trim();

    if (invite) {
        sessionStorage.setItem(INVITE_STORAGE_KEY, invite);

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
    const token = sessionStorage.getItem(INVITE_STORAGE_KEY)?.trim();
    return token ? token : null;
}

export function clearInviteToken(): void {
    sessionStorage.removeItem(INVITE_STORAGE_KEY);
}