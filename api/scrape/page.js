// api/scrape/page.js
import app from '../../server/index.js';

export default async function handler(req, res) {
  req.url = '/api/scrape/page';
  req.path = '/api/scrape/page';
  return app(req, res);
}
