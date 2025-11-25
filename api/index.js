// Vercel serverless function - handles all API routes
// Routes /api/* requests to the Express app
import app from '../server/index.js';

// Export the Express app - Vercel will handle routing automatically
export default app;

