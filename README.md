# DG Google Scholar Profile Extractor

iOS‑style Vite + React front-end that wraps the original `main.js` scraping logic, rotates user
agents, respects throttle delays, and lets you download clean XLSX exports directly from the UI.

## Features

- Vite + Tailwind CSS v4 (via `@tailwindcss/vite`) + Framer Motion for a subtle iOS 26 inspired interface
- React Toastify notifications, animated hero, and modern glass UI components
- Express API (`server/index.js`) that mirrors the existing Python scraping strategy using axios +
  cheerio
- XLSX download utility powered by SheetJS on the client side
- Streaming-style scraper: the UI calls `/api/scrape/page` repeatedly, showing “5 fetched, 10 fetched…”
  logs, then unlocks the download button once the data is prepared
- Loading overlay with rotating math/stat quotes, a live progress feed, and anti-blocking tips

## Getting started

```bash
npm install
npm run dev
```

The command above runs both the Vite dev server (default `http://localhost:5173`) and the Express
API (`http://localhost:5050`). Update `VITE_API_URL` in an `.env` file if you host the API
elsewhere.

## Production build

```bash
npm run build
npm run preview   # optional, serves the dist folder
```

Deploy the Vite `dist/` output to your static host and run the Express server (or any compatible
backend) alongside it. Make sure the client's `VITE_API_URL` points to the running scraper API.
