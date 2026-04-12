# ScholarXtract

ScholarXtract is a robust application to scrape and analyze Google Scholar profiles. Features a simple manual scrape mode, and an efficient bulk mode. Built with React (Vite) and an Express.js backend scraper.

## Getting Started

### Prerequisites

You need Node.js (v18+) and npm/yarn installed. You also need a ScraperAPI key account because Google Scholar blocks standard scraping instantly.

### Installation

1. Clone or download the repository.
2. Install dependencies for the root:
   ```sh
   npm install
   ```

### Environment Variables

Please create a `.env` file in the root of the project with your proxy keys (up to 8 keys can be used for rotation).

```env
# Required at least 1 key for scraper bypass
SCRAPER_API_KEY="your_api_key_1"
SCRAPER_API_KEY2="your_api_key_2"

# Optional port
PORT=5050
```

> **Security Note:** Do not commit your `.env` file. It goes in `.gitignore`. Production deployment over Vercel should use Vercel's environment variables.

### Local Development

Run both the frontend and backend sequentially or with concurrently.

Start the backend:
```sh
npm run server
```

Start the frontend:
```sh
npm run dev
```

### Production / Deploy

The app is optimized for Vercel deployment as a serverless monolithic app (running frontend build + serverless `.js` routes).

1. Add your ScraperAPI keys securely to the Vercel env.
2. Deploy the project with the `vercel` CLI, or link it via Github.

## Key Technologies

- **Frontend**: React, Tailwind CSS (V4), Framer Motion, React-Toastify.
- **Backend**: Express.js, Cheerio, Axios.
- **Formats Supported**: CSV, XLSX, XLS imports and exports using `xlsx`.
