// Vercel serverless function for /api/scrape
import app from '../../server/index.js';

export default async function handler(req, res) {
  req.url = '/api/scrape';
  req.path = '/api/scrape';
  return app(req, res);
}

