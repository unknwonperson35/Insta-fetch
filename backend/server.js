const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { URL } = require('url');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { spawn } = require('child_process');
const fs = require('fs');
const axios = require('axios');

puppeteer.use(StealthPlugin());

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 15, message: { error: 'Too many requests.', code: 'RATE_LIMIT_EXCEEDED' } });
app.use('/download', limiter);

const cache = new Map();
const CACHE_TTL = 1000 * 60 * 60; // 1 hr

function findYtDlp() {
  if (process.env.YTDLP_PATH) return process.env.YTDLP_PATH;
  for (const p of [
    'C:\\Users\\abhid\\AppData\\Local\\Programs\\Python\\Python313\\Scripts\\yt-dlp.exe',
    'C:\\Users\\abhid\\AppData\\Local\\Programs\\Python\\Python312\\Scripts\\yt-dlp.exe',
    'C:\\Users\\abhid\\AppData\\Local\\Programs\\Python\\Python311\\Scripts\\yt-dlp.exe',
    'C:\\Users\\abhid\\AppData\\Local\\Programs\\Python\\Python310\\Scripts\\yt-dlp.exe',
    'C:\\Python313\\Scripts\\yt-dlp.exe',
    'C:\\ProgramData\\pip\\Scripts\\yt-dlp.exe',
  ]) {
    if (fs.existsSync(p)) return p;
  }
  return 'yt-dlp';
}
const YTDLP = findYtDlp();

const delay = ms => new Promise(res => setTimeout(res, ms));

function cleanAndValidateUrl(rawInput) {
  let input = rawInput.trim();
  if (input.startsWith('http://')) input = 'https://' + input.slice(7);
  if (!input.match(/^https?:\/\//i)) input = 'https://' + input;

  let parsed;
  try { parsed = new URL(input); } catch { return { valid: false }; }

  if (!['www.instagram.com', 'instagram.com'].includes(parsed.hostname)) {
    return { valid: false };
  }

  const pathMatch = parsed.pathname.match(/^\/(reel|reels|p)\/([\w-]+)/i);
  if (!pathMatch) return { valid: false };

  const type = pathMatch[1].toLowerCase() === 'reels' ? 'reel' : pathMatch[1].toLowerCase();
  return { valid: true, url: `https://www.instagram.com/${type}/${pathMatch[2]}/` };
}

async function method1_metaScraping(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  const res = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36' },
    signal: controller.signal
  }).finally(() => clearTimeout(timeoutId));

  const html = res.data;

  const sharedDataMatch = html.match(/window\._sharedData\s*=\s*({.+?});/);
  if (sharedDataMatch && sharedDataMatch[1]) {
    try {
      const sharedData = JSON.parse(sharedDataMatch[1]);
      let extractedUrl = null;
      const findMediaUrls = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        if (obj.video_url && !extractedUrl) extractedUrl = obj.video_url;
        for (const key in obj) {
          if (extractedUrl) return;
          if (typeof obj[key] === 'object') findMediaUrls(obj[key]);
        }
      };
      findMediaUrls(sharedData);
      if (extractedUrl) return { download_url: extractedUrl, method_used: 'meta' };
    } catch { }
  }

  const videoMatch = html.match(/<meta\s+property="og:video"\s+content="([^"]+)"/i);
  if (videoMatch && videoMatch[1]) {
    return { download_url: videoMatch[1].replace(/&amp;/g, '&'), method_used: 'meta' };
  }

  const imgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
  if (imgMatch && imgMatch[1]) {
    return { download_url: imgMatch[1].replace(/&amp;/g, '&'), method_used: 'meta' };
  }

  throw new Error('No media in Meta');
}

async function method2_ytdlp(url) {
  return new Promise((resolve, reject) => {
    const args = ['-j', '--no-warnings', '--no-playlist', url];
    let stdoutChunks = [];
    let timedOut = false;

    const child = spawn(YTDLP, args, { shell: false, windowsHide: true });

    // Kill yt-dlp quickly to not hit the 15s global limit
    const killTimer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch { }
      reject(new Error('yt-dlp timeout exceeded'));
    }, 8000);

    child.stdout.on('data', (c) => stdoutChunks.push(c));
    child.on('error', (err) => { clearTimeout(killTimer); reject(err); });

    child.on('close', () => {
      clearTimeout(killTimer);
      if (timedOut) return;

      const rawStdout = Buffer.concat(stdoutChunks).toString('utf8').trim();
      if (rawStdout) {
        const firstJsonLine = rawStdout.split('\n').find(l => l.trim().startsWith('{'));
        if (firstJsonLine) {
          try {
            const info = JSON.parse(firstJsonLine);
            let downloadUrl = info.url || null;
            if (!downloadUrl && Array.isArray(info.formats)) {
              const vids = info.formats.filter(f => f.url && f.ext === 'mp4' && f.vcodec && f.vcodec !== 'none');
              vids.sort((a, b) => (b.height || 0) - (a.height || 0));
              if (vids.length) downloadUrl = vids[0].url;
            }
            if (downloadUrl) {
              return resolve({ download_url: downloadUrl, method_used: 'ytdlp' });
            }
          } catch (e) { }
        }
      }
      return reject(new Error('yt-dlp failed'));
    });
  });
}

async function method3_puppeteer(url) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled', '--mute-audio'],
      ignoreDefaultArgs: ['--enable-automation']
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    let networkMediaUrl = null;
    page.on('response', async (response) => {
      try {
        const reqUrl = response.url();
        const contentType = response.headers()['content-type'] || '';
        if (reqUrl.includes('graphql')) {
          const body = await response.json().catch(() => null);
          if (body && body.data && body.data.xdt_shortcode_media) {
            const media = body.data.xdt_shortcode_media;
            if (media.video_url) networkMediaUrl = media.video_url;
            else if (media.display_url) networkMediaUrl = media.display_url;
          }
        }
        if (contentType.includes('video/mp4') && !networkMediaUrl) {
          networkMediaUrl = response.url();
        }
      } catch (e) { }
    });

    // Per rules: Limit Puppeteer page load: waitUntil: domcontentloaded, timeout: 15000
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => { });

    // Try fast UI bypass
    try {
      const closeBtn = await page.$('div[role="dialog"] svg[aria-label="Close"]');
      if (closeBtn) await closeBtn.click();
    } catch (e) { }

    let finalMediaUrl = null;
    const videoHandle = await page.$('video');
    if (videoHandle) {
      finalMediaUrl = await page.evaluate(video => video.getAttribute('src') || video.currentSrc, videoHandle);
      if (finalMediaUrl && finalMediaUrl.startsWith('blob:')) finalMediaUrl = null;
    }

    if (!finalMediaUrl) finalMediaUrl = networkMediaUrl;

    if (!finalMediaUrl) {
      throw new Error('Blocked or unavailable');
    }

    return { download_url: finalMediaUrl, method_used: 'puppeteer' };
  } finally {
    if (browser) await browser.close().catch(() => { });
  }
}

async function fetchHybridPipeline(url) {
  if (cache.has(url)) {
    const cachedItem = cache.get(url);
    if (Date.now() - cachedItem.timestamp < CACHE_TTL) return cachedItem.data;
    cache.delete(url);
  }

  try {
    const m1 = await method1_metaScraping(url);
    cache.set(url, { data: m1, timestamp: Date.now() });
    return m1;
  } catch (e) { }

  try {
    const m2 = await method2_ytdlp(url);
    cache.set(url, { data: m2, timestamp: Date.now() });
    return m2;
  } catch (e) { }

  let attempts = 0;
  while (attempts < 2) {
    attempts++;
    try {
      const m3 = await Promise.race([
        method3_puppeteer(url),
        new Promise((_, r) => setTimeout(() => r(new Error('Puppeteer limit')), 15000))
      ]);
      cache.set(url, { data: m3, timestamp: Date.now() });
      return m3;
    } catch (e3) {
      if (attempts < 2) {
        await delay(3000); // Wait 3 seconds, retry once only
        continue;
      }
      throw new Error('This post is not accessible right now');
    }
  }
}

app.post('/download', async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'This post is not accessible right now' });
  }

  const validation = cleanAndValidateUrl(url);
  if (!validation.valid) {
    return res.status(400).json({ error: 'This post is not accessible right now' });
  }

  try {
    // 1. Add global timeout (max 15 seconds) strictly across the entire route
    const info = await Promise.race([
      fetchHybridPipeline(validation.url),
      new Promise((_, reject) => setTimeout(() => reject(new Error('This post is not accessible right now')), 15000))
    ]);
    return res.json(info);
  } catch (err) {
    return res.status(400).json({ error: 'This post is not accessible right now' });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
app.listen(PORT, () => console.log(`\n🚀 Stable Hybrid Download Pipeline running on http://localhost:${PORT}`));
