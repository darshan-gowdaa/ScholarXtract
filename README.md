# DG Google Scholar Profile Extractor

iOS‑style Vite + React front-end that wraps the original `main.js` scraping logic, rotates user
agents, respects throttle delays, and lets you download clean XLSX exports directly from the UI.

## Features

- Vite + Tailwind CSS v4 (via `@tailwindcss/vite`) + Framer Motion for a subtle iOS 26 inspired interface
- React Toastify notifications, animated hero, and modern glass UI components
- Express API (`server/index.js`) that mirrors the existing Python scraping strategy using axios +
  cheerio
- XLSX download utility powered by SheetJS on the client side
- Streaming-style scraper: the UI calls `/api/scrape/page` repeatedly, showing "5 fetched, 10 fetched…"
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

## 🚀 Deployment to Vercel

This project is configured for **full-stack deployment to Vercel** (frontend + backend on the same domain).

### Prerequisites

1. Create a [Vercel account](https://vercel.com) (free tier works perfectly)
2. Install Vercel CLI (optional, for CLI deployment):
   ```bash
   npm install -g vercel
   ```

### Quick Deploy

#### Option 1: Deploy via Vercel Dashboard (Recommended) ⭐

1. **Push your code to GitHub** (if not already done)

2. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**

3. **Click "Add New..." → "Project"**

4. **Import your GitHub repository**

5. **Configure the project:**

   - Framework Preset: **Other** (or leave as auto-detected)
   - Root Directory: `./` (default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `dist` (auto-detected)
   - Install Command: `npm install` (auto-detected)

6. **Click "Deploy"**

   Vercel will automatically:

   - Build your frontend (Vite)
   - Deploy your backend API as serverless functions
   - Make everything available on the same domain

7. **Your app will be live!** 🎉

   Vercel will provide you with a URL like: `https://your-project.vercel.app`

#### Option 2: Deploy via CLI

1. **Login to Vercel:**

   ```bash
   vercel login
   ```

2. **Deploy:**

   ```bash
   vercel
   ```

   Follow the prompts:

   - Set up and deploy? **Y**
   - Which scope? (select your account)
   - Link to existing project? **N** (first time)
   - Project name? (press enter for default)
   - Directory? (press enter for `./`)
   - Override settings? **N**

3. **Deploy to production:**
   ```bash
   vercel --prod
   ```

### Project Structure

- **Frontend**: Built with Vite → Output in `dist/`
- **Backend**: Express server in `server/index.js` → Deployed as serverless function in `api/`
- **API Routes**: `/api/health`, `/api/scrape`, `/api/scrape/page`

### How It Works

1. **Frontend**: Vercel serves static files from the `dist/` directory (built by Vite)
2. **Backend**: API routes in `/api/*` are handled by the Express serverless function
3. **Same Domain**: Everything runs on the same domain, so no CORS issues!

### Environment Variables (Optional)

If you need to set environment variables:

1. Go to your project in Vercel Dashboard
2. Settings → Environment Variables
3. Add variables as needed (e.g., `CLIENT_ORIGIN`)

**Note**: The app automatically detects the environment and uses relative URLs for API calls when deployed, so no configuration is needed for basic deployment.

### Troubleshooting

**Build fails?**

- Check that all dependencies are in `package.json`
- Verify `npm run build` works locally

**API not working?**

- Check that `api/index.js` exists and exports the Express app
- Verify routes are prefixed with `/api/` in `server/index.js`
- Check Vercel function logs in the dashboard

**Frontend not loading?**

- Ensure `dist/` folder is generated after build
- Check that `vercel.json` is configured correctly

## 📁 Project Structure

```
.
├── api/
│   └── index.js          # Vercel serverless function wrapper
├── server/
│   └── index.js          # Express API server
├── src/
│   ├── components/       # React components
│   ├── hooks/            # Custom React hooks
│   └── constants/        # App constants and configuration
├── vercel.json           # Vercel deployment configuration
└── package.json
```

## 🔧 Development

```bash
# Install dependencies
npm install

# Run development server (frontend + backend)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Notes

- The API automatically uses relative URLs when deployed (no CORS issues!)
- For local development, API runs on `http://localhost:5050`
- All API routes are prefixed with `/api/`
