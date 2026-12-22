/**
 * Who may create what. Mirrors the server's checks (posts.controller.js
 * `createPost`, routes/events.js `POST /create`), which stay the authority:
 * this only keeps the UI from offering an action that is sure to be refused.
 * Alumni also need verification, which ProtectedVerificationRoute enforces for
 * the whole dashboard.
 */
const POST_ROLES = ["alumni", "faculty", "admin"];
const HOST_ROLES = ["alumni", "faculty"];

export const canCreatePosts = (role?: string) => POST_ROLES.includes(role ?? "");
export const canHostEvents = (role?: string) => HOST_ROLES.includes(role ?? "");
