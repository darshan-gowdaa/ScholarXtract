// Vercel serverless function for /api/scrape/page
import app from '../../server/index.js';

export default async function handler(req, res) {
  // Set the URL path so Express routes match correctly
  req.url = '/api/scrape/page';
  req.path = '/api/scrape/page';
  return app(req, res);
}

