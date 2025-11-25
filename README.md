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

## Deployment to GitHub Pages

This project is configured for GitHub Pages deployment using `gh-pages`.

### Prerequisites

1. Make sure your repository is pushed to GitHub
2. Ensure you have `gh-pages` installed (already included in devDependencies)

### Deploying

```bash
# Build and deploy to GitHub Pages
npm run deploy
```

This will:
- Build the project with the correct base path for GitHub Pages
- Deploy the `dist/` folder to the `gh-pages` branch
- Make your site available at `https://[username].github.io/DG-google-scolar-profile-extractor/`

### Important Notes

1. **Backend API**: The frontend expects a backend API. You'll need to deploy the Express server separately (e.g., using Heroku, Railway, Render, etc.) and update the `VITE_API_URL` environment variable.

2. **Environment Variables**: Before building for production, create a `.env.production` file (or set environment variables in your hosting platform) with:
   ```
   VITE_API_URL=https://your-api-url.com
   ```

3. **GitHub Pages Settings**: After the first deployment, go to your repository's Settings → Pages and ensure the source is set to the `gh-pages` branch.

4. **Base Path**: The project is configured to work with the repository name as the base path. If you rename your repository, update the base path in `vite.config.js`.

### Manual Deployment

If you prefer to deploy manually:

```bash
# Build for GitHub Pages
npm run build:gh-pages

# Deploy using gh-pages
npx gh-pages -d dist
```
