const crypto = require("crypto");

/**
 * Validates an event QR invitation token against backend env config.
 * Never logs or leaks the expected secret token.
 *
 * @param {unknown} token
 * @returns {{ valid: true } | { valid: false, status: number, reason: string }}
 */
function validateQrInvite(token) {
    const expectedToken = process.env.ALUMNI_MEET_QR_TOKEN;
    const expiresAtRaw = process.env.ALUMNI_MEET_QR_EXPIRES_AT;

    // 1. Validate backend configuration
    if (!expectedToken || !expiresAtRaw) {
        return {
            valid: false,
            status: 500,
            reason: "QR invitation is not configured on the server",
        };
    }

    // 2. Validate expiry date format & check if expired
    const expiresAtMs = Date.parse(expiresAtRaw);
    if (Number.isNaN(expiresAtMs)) {
        return {
            valid: false,
            status: 500,
            reason: "QR invitation expiry configuration is invalid",
        };
    }

    if (Date.now() > expiresAtMs) {
        return {
            valid: false,
            status: 403,
            reason: "Invitation token has expired",
        };
    }

    // 3. Validate incoming token type & presence
    if (typeof token !== "string" || token.trim().length === 0) {
        return {
            valid: false,
            status: 400,
            reason: "Invitation token is required",
        };
    }

    // 4. Timing-safe comparison (buffers MUST be equal length first)
    const providedBuffer = Buffer.from(token.trim(), "utf8");
    const expectedBuffer = Buffer.from(expectedToken, "utf8");

    if (providedBuffer.length !== expectedBuffer.length) {
        return {
            valid: false,
            status: 403,
            reason: "Invalid invitation token",
        };
    }

    const isMatch = crypto.timingSafeEqual(providedBuffer, expectedBuffer);
    if (!isMatch) {
        return {
            valid: false,
            status: 403,
            reason: "Invalid invitation token",
        };
    }

    return { valid: true };
}

module.exports = {
    validateQrInvite,
};