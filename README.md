# InstaFetch 🎬

> **Fast, minimal Instagram Reel & Post downloader.** No login. No storage. No fuss.

---

## Folder Structure

```
Instagram/
├── backend/
│   ├── server.js          # Express API + yt-dlp integration
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── mediaApi.js      # Axios API service
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── HeroSection.jsx  # URL input + download flow
│   │   │   ├── ResultCard.jsx   # Media preview + download
│   │   │   ├── Loader.jsx
│   │   │   ├── FeaturesSection.jsx
│   │   │   ├── HowItWorksSection.jsx
│   │   │   └── Footer.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── install.bat            # One-click dependency installer (Windows)
├── start.bat              # One-click dev server launcher (Windows)
└── package.json
```

---

## Prerequisites

1. **Node.js** ≥ 18 — [nodejs.org](https://nodejs.org)
2. **yt-dlp** — [github.com/yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp/releases)

   Install yt-dlp so it's available on your PATH:
   ```
   # Option 1: using pip
   pip install yt-dlp

   # Option 2: download binary and add to PATH (Windows)
   # Download yt-dlp.exe → place in C:\Windows\ or another PATH folder
   ```

   Verify: `yt-dlp --version`

---

## Quick Start (Windows)

```bat
:: Step 1 — Install all dependencies
install.bat

:: Step 2 — Start both servers
start.bat
```

Then open **http://localhost:5173**

---

## Manual Setup

### Backend
```bash
cd backend
npm install
node server.js
# → Running on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# → Running on http://localhost:5173
```

---

## API Reference

### `POST /download`

**Request**
```json
{ "url": "https://www.instagram.com/reel/ABC123/" }
```

**Response (200 OK)**
```json
{
  "title": "Reel title",
  "thumbnail": "https://...",
  "download_url": "https://...",
  "duration": 30,
  "uploader": "username"
}
```

**Error responses**

| Code | HTTP | Meaning |
|------|------|---------|
| `MISSING_URL` | 400 | No URL in request |
| `INVALID_URL` | 400 | Not a valid Instagram Reel/Post URL |
| `LOGIN_REQUIRED` | 403 | Private post |
| `NOT_FOUND` | 404 | Post deleted |
| `TIMEOUT` | 504 | yt-dlp timed out |
| `EXTRACTION_FAILED` | 500 | yt-dlp error |
| `RATE_LIMIT_EXCEEDED` | 429 | > 15 req/min |

### `GET /health`
```json
{ "status": "ok", "timestamp": "..." }
```

---

## Environment Variables

**Backend** (`backend/.env`)
```
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

**Frontend** (`frontend/.env`)
```
VITE_API_URL=            # Leave empty in dev (uses Vite proxy)
                         # Set to backend URL in production
```

---

## Deployment

### Backend → [Render](https://render.com) / [Railway](https://railway.app)

1. Push `backend/` to a Git repo
2. Create a new **Web Service**
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add env var: `NODE_ENV=production`
6. **Important**: ensure yt-dlp is installed in the build environment:
   - Add a build command: `npm install && pip install yt-dlp` (if pip available)
   - Or use a custom Docker image with yt-dlp pre-installed

### Frontend → [Vercel](https://vercel.com)

1. Push `frontend/` to a Git repo
2. Import project in Vercel
3. Framework: **Vite**
4. Add env var: `VITE_API_URL=https://your-backend.onrender.com`
5. Deploy

---

## Security Notes

- Rate limited to **15 requests/minute per IP**
- URL validated against `instagram.com` domain + path whitelist
- Shell injection prevented by URL validation + character escaping
- Media **never stored** on server — direct URL passthrough only
- Only **public** Instagram posts supported

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| HTTP client | Axios |
| Backend | Node.js + Express |
| Media extraction | yt-dlp via child_process |
| Rate limiting | express-rate-limit |
