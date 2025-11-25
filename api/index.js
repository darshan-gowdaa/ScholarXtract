// Vercel serverless function - handles all /api/* routes
import app from '../server/index.js';

// Wrap Express app for Vercel serverless functions
export default function handler(req, res) {
  // Pass request to Express app
  return app(req, res);
}

