const axios = require('axios');
const { getNextProxy, markFailed, toAxiosProxy } = require('../utils/proxyManager');

const IG_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/javascript, */*; q=0.01',
    'Accept-Language': 'en-US,en;q=0.9',
    'X-IG-App-ID': '936619743392459',
    'X-Requested-With': 'XMLHttpRequest',
    'Referer': 'https://www.instagram.com/',
    'Origin': 'https://www.instagram.com',
};

function isProxyError(err) {
    if (!err) return false;
    const code = err.code || '';
    const msg = (err.message || '').toLowerCase();
    return ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', 'EHOSTUNREACH'].includes(code)
        || msg.includes('proxy') || msg.includes('tunnel') || err.response?.status === 407;
}

function withTimeout(promise, ms) {
    const timeout = new Promise((_, r) =>
        setTimeout(() => r(new Error(`Timeout after ${ms}ms`)), ms)
    );
    return Promise.race([promise, timeout]);
}

async function axiosFetch(url, proxy) {
    const res = await axios.get(url, {
        headers: IG_HEADERS,
        proxy: toAxiosProxy(proxy),
        timeout: 2000,
    });
    return res.data;
}

// Endpoint 1: ?__a=1&__d=dis (legacy)
async function tryLegacyEndpoint(shortcode, proxy) {
    const data = await axiosFetch(
        `https://www.instagram.com/p/${shortcode}/?__a=1&__d=dis`,
        proxy
    );
    if (data?.items?.[0]) {
        const item = data.items[0];
        if (item.video_versions?.length)
            return { download_url: item.video_versions[0].url, method_used: 'graphql_legacy' };
        if (item.image_versions2?.candidates?.length)
            return { download_url: item.image_versions2.candidates[0].url, method_used: 'graphql_legacy' };
    }
    if (data?.graphql?.shortcode_media) {
        const m = data.graphql.shortcode_media;
        if (m.video_url) return { download_url: m.video_url, method_used: 'graphql_legacy' };
        if (m.display_url) return { download_url: m.display_url, method_used: 'graphql_legacy' };
    }
    throw new Error('Legacy endpoint: no media');
}

// Endpoint 2: /api/v1/media/by/shortcode/
async function tryWebInfoEndpoint(shortcode, proxy) {
    const data = await axiosFetch(
        `https://www.instagram.com/api/v1/media/by/shortcode/?shortcode=${shortcode}`,
        proxy
    );
    if (data?.items?.[0]) {
        const item = data.items[0];
        if (item.video_versions?.length)
            return { download_url: item.video_versions[0].url, method_used: 'graphql_web' };
        if (item.image_versions2?.candidates?.length)
            return { download_url: item.image_versions2.candidates[0].url, method_used: 'graphql_web' };
    }
    throw new Error('Web info endpoint: no media');
}

// Endpoint 3: oEmbed (public, no auth needed)
async function tryOembedEndpoint(shortcode, proxy) {
    const targetUrl = `https://www.instagram.com/p/${shortcode}/`;
    const data = await axiosFetch(
        `https://api.instagram.com/oembed/?url=${encodeURIComponent(targetUrl)}&maxwidth=640`,
        proxy
    );
    if (data?.thumbnail_url)
        return { download_url: data.thumbnail_url, method_used: 'graphql_oembed' };
    throw new Error('oEmbed: no media');
}

async function method2_graphql(shortcode) {
    const proxy = getNextProxy();

    try {
        return await Promise.any([
            withTimeout(tryLegacyEndpoint(shortcode, proxy), 2000),
            withTimeout(tryWebInfoEndpoint(shortcode, proxy), 2000),
            withTimeout(tryOembedEndpoint(shortcode, proxy), 2000),
        ]);
    } catch (err) {
        if (proxy && isProxyError(err)) markFailed(proxy.raw);
        throw new Error('All GraphQL endpoints failed');
    }
}

module.exports = { method2_graphql };
