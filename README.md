<div align="center">

![ScholarXtract — Real UI Showcase](docs/screens/hero-showcase.png)

<br/>

<sub>Extract titles, authors, venues, years, and citation counts from Google Scholar profiles — in single-profile or bulk Excel/CSV queue mode — and export clean `.xlsx`, `.csv`, and `.pdf` reports.</sub>

<br/>

<p align="center">
  <a href="https://scholar-xtract.vercel.app">
    <img src="https://shieldcn.dev/badge/Live%20App-Open-255cba.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=255cba&valueColor=ffffff" alt="Live App"/>
  </a>
  <a href="https://github.com/darshan-gowdaa/ScholarXtract/stargazers">
    <img src="https://shieldcn.dev/github/stars/darshan-gowdaa/ScholarXtract.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=f6c343&valueColor=18181b&logo=github&logoColor=f6c343" alt="Stars"/>
  </a>
  <a href="https://github.com/darshan-gowdaa/ScholarXtract/network/members">
    <img src="https://shieldcn.dev/github/forks/darshan-gowdaa/ScholarXtract.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=34d399&valueColor=052e16&logo=git&logoColor=34d399" alt="Forks"/>
  </a>
  <a href="package.json">
    <img src="https://shieldcn.dev/badge/React-19.2-73c0f4.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=1d4ed8&valueColor=ffffff&logo=react&logoColor=73c0f4" alt="React 19.2"/>
  </a>
  <a href="package.json">
    <img src="https://shieldcn.dev/badge/Vite-8.0-8b5cf6.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=5b21b6&valueColor=ffffff&logo=vite&logoColor=c4b5fd" alt="Vite 8.0"/>
  </a>
  <a href="package.json">
    <img src="https://shieldcn.dev/badge/Tailwind%20CSS-4.2-06b6d4.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=0e7490&valueColor=ffffff&logo=tailwindcss&logoColor=67e8f9" alt="Tailwind CSS 4.2"/>
  </a>
  <a href="package.json">
    <img src="https://shieldcn.dev/badge/Express-5.2-f6c343.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=986b2e&valueColor=ffffff&logo=express&logoColor=fde68a" alt="Express 5.2"/>
  </a>
  <a href="#features">
    <img src="https://shieldcn.dev/badge/Exports-XLSX%20%7C%20CSV%20%7C%20PDF-34d399.svg?mode=dark&radius=999&font=geist&split=true&height=28&fontSize=12&labelColor=0f0d18&labelTextColor=f3f4f8&color=047857&valueColor=ffffff" alt="Exports XLSX CSV PDF"/>
  </a>
</p>

**[Open live app](https://scholar-xtract.vercel.app)** · **[Run locally](#local-development)**

<sub>[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [API](#api-reference) · [Environment](#environment-variables) · [Deploy](#deploying-to-vercel)</sub>

</div>

---

## Features

| Area | Details |
| --- | --- |
| **Single Scholar Fetch** | Paste any `scholar.google.com/citations?user=...` URL (or load a random example URL), pick a speed mode (`Slow 5s`, `Medium 2s`, `Fast 0s`), and stream paginated pulls up to `20` pages (`100` papers/page). |
| **Bulk Queue Mode** | Upload `.xlsx`, `.xls`, or `.csv` files (up to `25` unique Scholar profile links per batch), track live row status (`PENDING` / `RUNNING` / `SUCCESS` / `ERROR`), remove individual jobs, and inspect combined or per-scholar results. |
| **Custom Google Sheets CSV** | Save published Google Sheets CSV links (`.../spreadsheets/.../pub?output=csv`) in `localStorage` inside the **Import Data Source** modal to reuse department lists. |
| **Yearly Stats & Filtering** | Summarizes total publications and citations with interactive year pills, client-side search across titles/authors/years/citations, sortable columns, and infinite-scroll pagination (`50` rows/chunk). |
| **Multi-Format Exports** | Exports single or bulk compilations to **Excel (`.xlsx`)** (multi-sheet workbook with `Summary` + per-scholar tabs in bulk mode), **CSV (`.csv`)**, and landscape **PDF (`.pdf`)** with auto-tables and clickable article/citation links via `jsPDF` + `jspdf-autotable`. |
| **Proxy Key Rotation** | Randomizes across `SCRAPER_API_KEY`..`SCRAPER_API_KEY8` with exponential retry backoff on `429`/`503`, automatic failover on `401`/`403`, CAPTCHA detection, and `2s` minimum per-host request spacing. |
| **Responsive Dark UI** | Built with React 19, Tailwind CSS v4, Framer Motion transitions, reduced-motion overrides, mobile card layout, and gzip/brotli build compression. |

## Screenshots

All screenshots are rendered directly from the live app at [scholar-xtract.vercel.app](https://scholar-xtract.vercel.app).

<sub>*Results, sort, export, and bulk-completion states use an illustrative sample researcher fixture intercepted via Playwright <code>page.route('**/api/scrape**', ...)</code> so zero paid ScraperAPI quota was consumed.*</sub>

| Results dashboard & yearly metrics | Sortable table (`Cited ↓`) |
| :---: | :---: |
| <a href="docs/screens/desktop-results.png"><img src="docs/screens/desktop-results.png" alt="ScholarXtract desktop results view with Dr. Maya Raman KPI cards, yearly publication/citation pills, and sortable Articles published table" width="100%" /></a> | <a href="docs/screens/desktop-results-sorted.png"><img src="docs/screens/desktop-results-sorted.png" alt="ScholarXtract publications table sorted descending by Citations with Article and Citations links" width="100%" /></a> |
| Total publications (`14`), citations (`2,302`), interactive year pills, and publication table | Click any column header (`Title`, `Authors`, `Cited`, `Year`) to sort ascending or descending |

| Search filter & Export menu | Bulk Queue Mode (3/3 complete) |
| :---: | :---: |
| <a href="docs/screens/desktop-results-export.png"><img src="docs/screens/desktop-results-export.png" alt="ScholarXtract search filter active with Export dropdown showing Excel, CSV, and PDF options" width="100%" /></a> | <a href="docs/screens/desktop-bulk-results.png"><img src="docs/screens/desktop-bulk-results.png" alt="ScholarXtract Bulk Queue Mode showing 3/3 done 100% progress bar, SUCCESS status badges, profile selector, and combined totals" width="100%" /></a> |
| Live search filtering paired with **Excel (`.xlsx`)**, **CSV (`.csv`)**, and **PDF (`.pdf`)** export menu | Multi-profile batch progress bar, per-row `SUCCESS` status, and combined profile switcher (`19` papers · `2,637` citations) |

| Single Scholar Fetch (landing) | Example URL loaded · Medium speed |
| :---: | :---: |
| <a href="docs/screens/desktop-single.png"><img src="docs/screens/desktop-single.png" alt="ScholarXtract desktop landing view showing Single Scholar Fetch mode, URL input, and speed mode cards" width="100%" /></a> | <a href="docs/screens/desktop-single-ready.png"><img src="docs/screens/desktop-single-ready.png" alt="ScholarXtract desktop view with an example Google Scholar URL filled in, Fetch button revealed, and Medium speed selected" width="100%" /></a> |
| Obsidian glassmorphic landing view with mode switcher and `Slow` / `Medium` / `Fast` speed cards | One-click **Example** fills the input client-side and reveals **Fetch** |

| Bulk Queue Mode (empty) | Import Data Source modal |
| :---: | :---: |
| <a href="docs/screens/desktop-bulk.png"><img src="docs/screens/desktop-bulk.png" alt="ScholarXtract Bulk Queue Mode view awaiting an Excel or CSV workbook import" width="100%" /></a> | <a href="docs/screens/desktop-bulk-import.png"><img src="docs/screens/desktop-bulk-import.png" alt="ScholarXtract Import Data Source modal with drag-and-drop upload and Edit CSVs button" width="100%" /></a> |
| Multi-profile batch queue panel supporting `.xlsx`, `.xls`, and `.csv` | Drag-and-drop device upload plus saved Google Sheets CSV manager |

| Mobile results cards (`390×844`) | Mobile landing (`390×844`) |
| :---: | :---: |
| <a href="docs/screens/mobile-results.png"><img src="docs/screens/mobile-results.png" alt="ScholarXtract mobile results view showing stacked article cards with citation counts and Article/Citations links" width="290" /></a> | <a href="docs/screens/mobile-single.png"><img src="docs/screens/mobile-single.png" alt="ScholarXtract mobile viewport layout showing stacked mode tabs, compact icon buttons, and speed cards" width="290" /></a> |
| Responsive card layout with search, Export button, and direct links | Stacked mode switcher and icon-only URL actions |

## Architecture

```mermaid
flowchart LR
  UI["React 19 + Vite 8 UI"] -->|"POST /api/scrape/page (Single)<br/>POST /api/scrape (Bulk)"| API["Express 5 / Vercel Serverless"]
  API -->|"Random rotation + retry"| Proxy["ScraperAPI (1–8 keys)"]
  Proxy -->|"HTML (cstart, pagesize=100)"| Scholar["Google Scholar"]
  Scholar --> Parser["Cheerio parser + CAPTCHA check"]
  Parser --> UI
  UI --> Export["xlsx / CSV / jsPDF exports"]
```

- **Local dev:** Vite proxies `/api` to the standalone Express server (`http://localhost:5050`).
- **Production:** Vercel serves the static `dist/` bundle alongside serverless wrappers in `api/` (`api/health.js`, `api/scrape.js`, `api/scrape/page.js`) backed by the same Express app (`server/index.js`).

## Tech Stack

| Layer | Packages |
| --- | --- |
| **Frontend** | `react` `^19.2.5`, `vite` `^8.0.8`, `tailwindcss` `^4.2.2` (`@tailwindcss/vite`), `framer-motion` `^12.38.0`, `lucide-react` `^1.8.0`, `react-toastify` `^11.0.5`, `react-helmet-async` `^3.0.0`, `clsx` `^2.1.1` |
| **Backend** | `express` `^5.2.1`, `cheerio` `^1.2.0`, `axios` `^1.15.0`, `cors` `^2.8.6`, `dotenv` `^17.4.1` |
| **Import / Export** | `xlsx` `^0.18.5`, `jspdf` `^4.2.1`, `jspdf-autotable` `^5.0.7` |
| **Tooling & Telemetry** | `concurrently` `^9.2.1`, `nodemon` `^3.1.14`, `eslint` `^9.0.0`, `vite-plugin-compression2` `^2.5.3`, `@vercel/analytics` `^2.0.1`, `@vercel/speed-insights` `^2.0.0` |

## API Reference

All routes are mounted under `/api` via `server/routes/apiRouter.js` and mirrored by Vercel serverless entrypoints in `api/`.

| Method | Endpoint | Request body | Response |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | `{ ok: true, timestamp }` |
| `POST` | `/api/scrape` | `{ profileUrl, maxPages? }` (`maxPages` defaults to `5`, capped at `20`) | `{ articles, meta: { total, scrapedAt, profileName } }` |
| `POST` | `/api/scrape/page` | `{ profileUrl, start? }` (`start` defaults to `0`, `100` rows/page) | `{ articles, nextStart, hasMore, profileName, usedProxyKeyLabel }` |

URL validation enforces `hostname === "scholar.google.com"` with a `user` query parameter. Error responses normalize upstream failures (`NO_PROXY_KEY`, `CREDITS_EXHAUSTED`, `CAPTCHA`, `BLOCKED`, `UNAVAILABLE`, `PROXY_ERROR`) into clean JSON `{ message, code }` without exposing raw secrets or stack traces.

## Environment Variables

Create a `.env` file in the repository root for local development (ignored by `.gitignore`). At least one ScraperAPI key is required because Google Scholar rate-limits direct server requests.

```env
# Required — at least one key
SCRAPER_API_KEY="your_scraperapi_key_1"

# Optional — up to 8 keys for randomized rotation & failover
SCRAPER_API_KEY2="your_scraperapi_key_2"
SCRAPER_API_KEY3="your_scraperapi_key_3"
SCRAPER_API_KEY4="your_scraperapi_key_4"
SCRAPER_API_KEY5="your_scraperapi_key_5"
SCRAPER_API_KEY6="your_scraperapi_key_6"
SCRAPER_API_KEY7="your_scraperapi_key_7"
SCRAPER_API_KEY8="your_scraperapi_key_8"

# Optional server & CORS overrides
PORT=5050
CLIENT_ORIGIN="https://scholar-xtract.vercel.app"

# Optional frontend override (leave unset for Vite proxy / Vercel same-origin)
# VITE_API_URL=""
```

Never commit `.env` or real API keys. Set `SCRAPER_API_KEY*` variables in your Vercel project settings for production.

## Local Development

### Prerequisites

- **Node.js** `18+` and **npm**
- A **ScraperAPI** key

### Install & Run

```sh
git clone https://github.com/darshan-gowdaa/ScholarXtract.git
cd ScholarXtract
npm install --legacy-peer-deps
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite client and Express API concurrently (`concurrently`) |
| `npm run dev:client` | Start Vite dev server only (proxies `/api` → `http://localhost:5050`) |
| `npm run dev:server` | Start Express API with `nodemon server/index.js` |
| `npm run host` | Expose Vite dev server with `--host` alongside the Express API |
| `npm run build` | Build production bundle to `dist/` with gzip + brotli assets |
| `npm run lint` | Run ESLint across the repository |
| `npm run preview` | Preview the built `dist/` bundle locally |

## Deploying to Vercel

`vercel.json` is preconfigured with `buildCommand: "npm run build"`, `outputDirectory: "dist"`, `installCommand: "npm install --legacy-peer-deps"`, SPA rewrites, immutable `/assets/*` caching, precompressed `.br`/`.gz` headers, and `maxDuration: 30` seconds for `api/**/*.js`.

1. Import the repository into Vercel (or run `vercel`).
2. Add `SCRAPER_API_KEY` (and optional `SCRAPER_API_KEY2`–`SCRAPER_API_KEY8`, `CLIENT_ORIGIN`) under **Settings → Environment Variables**.
3. Deploy — frontend and `/api/*` serverless routes ship together from one project.

> **Note:** On Vercel, `api/**/*.js` functions have a `30s` execution cap (`vercel.json`). In Single Scholar Fetch mode the client paginates page-by-page via `/api/scrape/page`; in Bulk Queue Mode each profile calls `/api/scrape` (with a `90s` client timeout), so profiles with many pages may hit the serverless timeout sooner than local Express.

---

<div align="center">
  <sub>Built by <a href="https://github.com/darshan-gowdaa">Darshan Gowda G S</a> · <a href="https://www.darshan-gowdaa.tech/">darshan-gowdaa.tech</a></sub>
</div>
