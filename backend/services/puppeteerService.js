const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

async function method4_puppeteer(url) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled', '--mute-audio']
        });

        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36');
        await page.setViewport({ width: 1920, height: 1080 });

        try {
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        } catch {
            // Continue to evaluate
        }

        await new Promise(r => setTimeout(r, 5000));

        let finalMediaUrl = null;
        const videoHandle = await page.$('video');
        if (videoHandle) {
            finalMediaUrl = await page.evaluate(video => video.getAttribute('src') || video.currentSrc, videoHandle);
            if (finalMediaUrl && finalMediaUrl.startsWith('blob:')) finalMediaUrl = null;
        }

        if (!finalMediaUrl) {
            const imgHandle = await page.$('article img[style*="object-fit: cover"]');
            if (imgHandle) {
                finalMediaUrl = await page.evaluate(img => img.getAttribute('src'), imgHandle);
            }
        }

        if (!finalMediaUrl) {
            throw new Error('Blocked or unavailable');
        }

        return { download_url: finalMediaUrl, method_used: 'puppeteer' };
    } finally {
        if (browser) await browser.close().catch(() => { });
    }
}

module.exports = { method4_puppeteer };
