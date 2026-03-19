/**
 * proxyManager.js
 *
 * Reads proxies from the PROXIES environment variable (comma-separated),
 * or from the PROXY_LIST array below for local dev.
 *
 * Format: http://user:pass@host:port  OR  http://host:port
 *
 * How to configure:
 *   Option A – .env file (recommended for production):
 *     PROXIES=http://u:p@proxy1.com:8080,http://u:p@proxy2.com:8080
 *
 *   Option B – hardcode the array below for local testing:
 *     const PROXY_LIST = ['http://user:pass@proxy1:port', ...];
 */

const { URL } = require('url');

// ─── Proxy list (edit or use env var) ──────────────────────────────────────
const PROXY_LIST = (process.env.PROXIES || '')
    .split(',')
    .map(p => p.trim())
    .filter(Boolean);

// Add hardcoded proxies here for local dev (only used if PROXIES env is empty)
// const PROXY_LIST = [
//   'http://user:pass@proxy1.example.com:8080',
//   'http://user:pass@proxy2.example.com:8080',
// ];

const FAILURE_COOLDOWN_MS = 60_000; // 1 minute before a failed proxy is retried

// ─── Internal state ────────────────────────────────────────────────────────
const failedAt = new Map(); // proxyUrl -> timestamp of last failure
let index = 0;

// ─── Helpers ───────────────────────────────────────────────────────────────

function isAvailable(proxyUrl) {
    const ts = failedAt.get(proxyUrl);
    if (!ts) return true;
    if (Date.now() - ts > FAILURE_COOLDOWN_MS) {
        failedAt.delete(proxyUrl); // healed
        return true;
    }
    return false;
}

function parseProxy(proxyUrl) {
    try {
        const u = new URL(proxyUrl);
        return {
            raw: proxyUrl,
            protocol: u.protocol.replace(':', ''),
            host: u.hostname,
            port: parseInt(u.port, 10),
            auth: u.username ? { username: u.username, password: u.password } : undefined,
        };
    } catch {
        return null;
    }
}

// ─── Public API ─────────────────────────────────────────────────────────────

/** Returns true if any proxy is configured */
function hasProxies() {
    return PROXY_LIST.length > 0;
}

/**
 * Get the next available proxy, round-robin.
 * Returns a parsed proxy object or null if none are available.
 */
function getNextProxy() {
    if (!hasProxies()) return null;

    for (let tries = 0; tries < PROXY_LIST.length; tries++) {
        const candidate = PROXY_LIST[index % PROXY_LIST.length];
        index++;
        if (isAvailable(candidate)) return parseProxy(candidate);
    }

    // All proxies are cooling down — reset all and return first
    console.warn('[proxy] All proxies are on cooldown, resetting...');
    failedAt.clear();
    const first = PROXY_LIST[0];
    index = 1;
    return parseProxy(first);
}

/**
 * Mark a proxy as failed so it gets skipped during cooldown.
 * @param {string} proxyRaw - The raw proxy URL string
 */
function markFailed(proxyRaw) {
    if (proxyRaw) {
        console.warn(`[proxy] Marking failed: ${proxyRaw}`);
        failedAt.set(proxyRaw, Date.now());
    }
}

/**
 * Build axios-compatible proxy config from a parsed proxy object.
 * Pass this as the `proxy` field in axios options.
 */
function toAxiosProxy(parsed) {
    if (!parsed) return false; // false = no proxy in axios
    const config = {
        protocol: parsed.protocol,
        host: parsed.host,
        port: parsed.port,
    };
    if (parsed.auth) config.auth = parsed.auth;
    return config;
}

/**
 * Build the yt-dlp --proxy argument string from a parsed proxy object.
 */
function toYtdlpArg(parsed) {
    if (!parsed) return null;
    return parsed.raw; // yt-dlp accepts full URLs directly
}

module.exports = { hasProxies, getNextProxy, markFailed, toAxiosProxy, toYtdlpArg };
