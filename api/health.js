// Vercel serverless function for /api/health
import app from '../../server/index.js';

export default async function handler(req, res) {
  req.url = '/api/health';
  req.path = '/api/health';
  return app(req, res);
}

