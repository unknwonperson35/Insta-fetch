const { URL } = require('url');

function cleanAndValidateUrl(rawInput) {
    let input = rawInput.trim();
    if (input.startsWith('http://')) input = 'https://' + input.slice(7);
    if (!input.match(/^https?:\/\//i)) input = 'https://' + input;

    let parsed;
    try {
        parsed = new URL(input);
    } catch {
        return { valid: false };
    }

    if (!['www.instagram.com', 'instagram.com'].includes(parsed.hostname)) {
        return { valid: false };
    }

    // Remove query params
    parsed.search = '';

    const pathMatch = parsed.pathname.match(/^\/(reel|reels|p)\/([\w-]+)/i);
    if (!pathMatch) return { valid: false };

    const type = pathMatch[1].toLowerCase() === 'reels' ? 'reel' : pathMatch[1].toLowerCase();
    return { valid: true, url: `https://www.instagram.com/${type}/${pathMatch[2]}/`, shortcode: pathMatch[2] };
}

module.exports = { cleanAndValidateUrl };
