const { method1_metaScraping } = require('../services/metaService');
const { method2_graphql } = require('../services/graphqlService');
const { method3_ytdlp } = require('../services/ytdlpService');
const { cleanAndValidateUrl } = require('../utils/cleanUrl');

// ─── helpers ───────────────────────────────────────────────────────────────

function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
        promise.then(
            (v) => { clearTimeout(t); resolve(v); },
            (e) => { clearTimeout(t); reject(e); }
        );
    });
}

// ─── pipeline ──────────────────────────────────────────────────────────────

async function executePipeline(url, shortcode) {
    const start = Date.now();
    const elapsed = () => `${Date.now() - start}ms`;

    console.log(`\n[download] ─────────────────────────────────`);
    console.log(`[download] incoming url : ${url}`);
    console.log(`[download] shortcode    : ${shortcode}`);

    // ── STEP 1: yt-dlp (PRIMARY — most reliable for Reels and Posts) ────────
    // 15 s budget: service runs up to 3 sequential attempts × ~5 s each.
    try {
        console.log(`[download] trying → yt-dlp`);
        const result = await withTimeout(method3_ytdlp(url), 15000, 'yt-dlp');
        if (result && result.download_url) {
            console.log(`[download] ✅ SUCCESS via yt-dlp in ${elapsed()}`);
            return { download_url: result.download_url, method: 'ytdlp' };
        }
    } catch (err) {
        console.warn(`[download] ✗ yt-dlp failed in ${elapsed()}: ${err.message}`);
    }

    // ── STEP 2: Meta scraping (fallback 1) ──────────────────────────────────
    try {
        console.log(`[download] trying → meta scraping`);
        const result = await withTimeout(method1_metaScraping(url), 2000, 'meta');
        if (result && result.download_url) {
            console.log(`[download] ✅ SUCCESS via meta in ${elapsed()}`);
            return { download_url: result.download_url, method: 'meta' };
        }
    } catch (err) {
        console.warn(`[download] ✗ meta failed in ${elapsed()}: ${err.message}`);
    }

    // ── STEP 3: GraphQL endpoints (fallback 2) ───────────────────────────────
    try {
        console.log(`[download] trying → graphql`);
        const result = await withTimeout(method2_graphql(shortcode), 2000, 'graphql');
        if (result && result.download_url) {
            console.log(`[download] ✅ SUCCESS via graphql in ${elapsed()}`);
            return { download_url: result.download_url, method: 'graphql' };
        }
    } catch (err) {
        console.warn(`[download] ✗ graphql failed in ${elapsed()}: ${err.message}`);
    }

    console.error(`[download] ❌ ALL methods failed in ${elapsed()}`);
    throw new Error('All methods failed');
}

// ─── route handler ─────────────────────────────────────────────────────────

async function downloadMedia(req, res) {
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'Invalid Instagram link' });
    }

    const validation = cleanAndValidateUrl(url);
    if (!validation.valid) {
        return res.status(400).json({ error: 'Invalid Instagram link' });
    }

    try {
        const result = await executePipeline(validation.url, validation.shortcode);
        return res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('All methods failed')) {
            return res.status(404).json({
                error: 'Could not download this media. Instagram may have blocked the request or the post is private.'
            });
        }
        console.error('[download] Unexpected error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = { downloadMedia };
