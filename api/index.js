// Vercel serverless function - catch-all handler for all /api/* routes
import app from '../server/index.js';

// In Vercel, when /api/* is routed to api/index.js, 
// the req.url still includes the full path with /api prefix
export default app;

