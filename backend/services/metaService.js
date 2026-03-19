const axios = require('axios');
const { getNextProxy, markFailed, toAxiosProxy } = require('../utils/proxyManager');

async function method1_metaScraping(url) {
    const proxy = getNextProxy();
    const axiosProxy = toAxiosProxy(proxy);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
        const res = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'Referer': 'https://www.instagram.com/',
                'X-IG-App-ID': '936619743392459',
                'X-Requested-With': 'XMLHttpRequest',
                'Sec-Fetch-Dest': 'document',
                'Sec-Fetch-Mode': 'navigate',
                'Sec-Fetch-Site': 'none',
                'Connection': 'keep-alive',
            },
            proxy: axiosProxy,
            signal: controller.signal,
            timeout: 2000,
            maxRedirects: 5,
        });

        const html = res.data;

        const videoMatch = html.match(/<meta\s+property="og:video(?::url)?"\s+content="([^"]+)"/i)
            || html.match(/"video_url"\s*:\s*"([^"]+)"/);
        if (videoMatch && videoMatch[1]) {
            return { download_url: videoMatch[1].replace(/&amp;/g, '&'), method_used: 'meta' };
        }

        const imgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
        if (imgMatch && imgMatch[1]) {
            return { download_url: imgMatch[1].replace(/&amp;/g, '&'), method_used: 'meta' };
        }

        throw new Error('No media found in meta tags');
    } catch (err) {
        // If the error looks like a proxy/network rejection, mark this proxy failed
        if (proxy && isProxyError(err)) markFailed(proxy.raw);
        throw err;
    } finally {
        clearTimeout(timeoutId);
    }
}

function isProxyError(err) {
    if (!err) return false;
    const code = err.code || '';
    const msg = (err.message || '').toLowerCase();
    return ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', 'EHOSTUNREACH', 'ERR_BAD_RESPONSE'].includes(code)
        || msg.includes('proxy') || msg.includes('tunnel') || err.response?.status === 407;
}

module.exports = { method1_metaScraping };
