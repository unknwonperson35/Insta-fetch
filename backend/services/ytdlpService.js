const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { getNextProxy, markFailed, toYtdlpArg } = require('../utils/proxyManager');

// ─── yt-dlp binary location ────────────────────────────────────────────────

function findYtDlp() {
    if (process.env.YTDLP_PATH) return process.env.YTDLP_PATH;

    const youtubedl = require("yt-dlp-exec");

    async function downloadData(url) {
        try {
            const result = await youtubedl(url, {
                dumpSingleJson: true
            });

            console.log(result);
            return result;

        } catch (error) {
            console.error("yt-dlp error:", error);
            throw error;
        }
    }

    console.log('[ytdlp] binary not found in known paths, falling back to PATH lookup: yt-dlp');
    return 'yt-dlp';
}

const YTDLP = findYtDlp();

// ─── cookies.txt (backend root) ────────────────────────────────────────────

const COOKIES_PATH = path.resolve(__dirname, '..', 'cookies.txt');
const hasCookies = () => fs.existsSync(COOKIES_PATH);

// ─── Core runner ───────────────────────────────────────────────────────────

/**
 * Runs: yt-dlp -g -f best --no-playlist [extraArgs] <url>
 * Resolves with { download_url, method_used } or rejects with an Error.
 */
function runYtdlp(url, extraArgs = [], timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
        const args = [
            '-j',
            '-f', 'best',
            '--no-playlist',
            '--no-warnings',
            '--socket-timeout', '4',
            '--extractor-retries', '0',
            ...extraArgs,
            url,
        ];

        // Log command (hide cookie file content, just note it's present)
        const logArgs = args.map(a =>
            a === COOKIES_PATH ? '<cookies.txt>' : a
        );
        console.log(`[ytdlp] running: ${YTDLP} ${logArgs.join(' ')}`);

        const stdoutChunks = [];
        const stderrChunks = [];
        let timedOut = false;

        const child = spawn(YTDLP, args, { shell: false, windowsHide: true });

        const killTimer = setTimeout(() => {
            timedOut = true;
            try { child.kill('SIGKILL'); } catch { }
            reject(new Error('yt-dlp process timeout'));
        }, timeoutMs);

        child.stdout.on('data', (chunk) => stdoutChunks.push(chunk));
        child.stderr.on('data', (chunk) => stderrChunks.push(chunk));

        child.on('error', (err) => {
            clearTimeout(killTimer);
            console.error(`[ytdlp] spawn error: ${err.message}`);
            reject(err);
        });

        child.on('close', (code) => {
            clearTimeout(killTimer);
            if (timedOut) return;

            const stdout = Buffer.concat(stdoutChunks).toString('utf8').trim();
            const stderr = Buffer.concat(stderrChunks).toString('utf8').trim();

            if (stdout) {
                try {
                    const info = JSON.parse(stdout);
                    let download_url = info.url;

                    // Prefer direct mp4 format if available in formats array
                    if (info.formats && Array.isArray(info.formats)) {
                        const mp4Formats = info.formats.filter(f =>
                            f.ext === 'mp4' &&
                            f.vcodec !== 'none' &&
                            f.protocol && (f.protocol.startsWith('http'))
                        ).sort((a, b) => (b.height || 0) - (a.height || 0));

                        if (mp4Formats.length > 0) {
                            // Prefer formats with audio if possible
                            const withAudio = mp4Formats.find(f => f.acodec !== 'none');
                            download_url = withAudio ? withAudio.url : mp4Formats[0].url;
                        }
                    }

                    if (download_url && download_url.startsWith('http')) {
                        console.log(`[ytdlp] extracted URL (${download_url.length} chars)`);
                        return resolve({ download_url, method_used: 'ytdlp' });
                    }
                } catch (e) {
                    console.error(`[ytdlp] failed to parse JSON: ${e.message}`);
                }
            }

            const reason = stderr || stdout || `exit code ${code}`;
            console.warn(`[ytdlp] no valid URL found. reason: ${reason.slice(0, 200)}`);
            reject(new Error(reason.slice(0, 200) || 'yt-dlp returned no URL'));
        });
    });
}

function isProxyError(err) {
    const msg = (err?.message || '').toLowerCase();
    return msg.includes('proxy') || msg.includes('tunnel') || msg.includes('407')
        || msg.includes('connection refused') || msg.includes('timed out');
}

// ─── Public method ─────────────────────────────────────────────────────────

async function method3_ytdlp(url) {
    const proxy = getNextProxy();
    const proxyArgs = proxy ? ['--proxy', toYtdlpArg(proxy)] : [];

    // Attempt 1: with cookies + proxy (best for private/semi-private posts)
    if (hasCookies()) {
        try {
            return await runYtdlp(url, ['--cookies', COOKIES_PATH, ...proxyArgs]);
        } catch (err) {
            if (isProxyError(err) && proxy) markFailed(proxy.raw);
            console.warn(`[ytdlp] attempt 1 (cookies+proxy) failed: ${err.message}`);
        }
    }

    // Attempt 2: proxy only (no cookies)
    if (proxyArgs.length) {
        try {
            return await runYtdlp(url, proxyArgs);
        } catch (err) {
            if (isProxyError(err) && proxy) markFailed(proxy.raw);
            console.warn(`[ytdlp] attempt 2 (proxy-only) failed: ${err.message}`);
        }
    }

    // Attempt 3: plain (no proxy, no cookies) — works for most public Reels
    try {
        return await runYtdlp(url);
    } catch (err) {
        console.warn(`[ytdlp] attempt 3 (plain) failed: ${err.message}`);
        throw new Error('yt-dlp: all attempts failed');
    }
}

module.exports = { method3_ytdlp };
