// server/routes/apiRouter.js
import express from "express";
import { handleScrapeRoute, handleScrapePageRoute } from "../controllers/scrapeController.js";

const router = express.Router();

router.get("/health", (_, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

router.post("/scrape", handleScrapeRoute);
router.post("/scrape/page", handleScrapePageRoute);

export default router;
