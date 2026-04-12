// server/controllers/scrapeController.js
import * as cheerio from "cheerio";
import {
  enforceRequestSpacing,
  fetchWithScraperAPI,
  buildPageUrl,
  detectCaptcha,
  parseArticles,
  delay,
} from "../utils/scrapeHelpers.js";
import { handleScrapeError } from "../utils/errorHelper.js";

const MAX_PAGES = 20; // max pages the API will process per request

const validateScholarUrl = (raw) => {
  try {
    const parsed = new URL(raw);
    return parsed.hostname === "scholar.google.com" && parsed.searchParams.has("user");
  } catch {
    return false;
  }
};

export const fetchScholarPage = async (profileUrl, start = 0) => {
  const pageUrl = buildPageUrl(profileUrl, start);

  await enforceRequestSpacing(profileUrl);

  let response;

  try {
    response = await fetchWithScraperAPI(pageUrl);
    console.log(
      `[fetchScholarPage] Successfully fetched via ScraperAPI: ${pageUrl.substring(0, 60)}...`
    );
  } catch (error) {
    const status = error?.response?.status;
    const proxyKeyLabel = error?.proxyKeyLabel;

    console.error(
      "[fetchScholarPage] ScraperAPI request failed",
      JSON.stringify({
        pageUrl,
        status,
        error: error?.message,
        code: error?.code,
        proxyKeyLabel,
      })
    );
    if (proxyKeyLabel) {
      error.proxyKeyLabel = proxyKeyLabel;
    }
    throw error;
  }

  if (!response) {
    const err = new Error("Failed to fetch page from Google Scholar via proxy.");
    err.code = "BLOCKED";
    err.statusCode = 403;
    throw err;
  }

  const $ = cheerio.load(response.data);

  if (detectCaptcha($)) {
    const error = new Error("CAPTCHA detected. Please slow down.");
    error.code = "CAPTCHA";
    throw error;
  }

  const pageArticles = parseArticles($);
  const profileName = $("#gsc_prf_in").text().trim();
  return {
    articles: pageArticles,
    nextStart: start + 100,
    hasMore: pageArticles.length === 100,
    profileName,
    usedProxyKeyLabel: response?.scraperApiKeyLabel || null,
  };
};

export const scrapeScholarProfile = async (profileUrl, maxPages) => {
  const articles = [];
  let start = 0;
  let profileName = "";

  for (let page = 0; page < maxPages; page += 1) {
    const {
      articles: pageArticles,
      nextStart,
      hasMore,
      profileName: currentProfileName,
    } = await fetchScholarPage(profileUrl, start);

    if (!profileName && currentProfileName) {
      profileName = currentProfileName;
    }

    if (pageArticles.length === 0) break;
    articles.push(...pageArticles);

    if (!hasMore) break;
    start = nextStart;

    if (page < maxPages - 1) {
      const isProduction = process.env.VERCEL === "1";
      const baseDelay = isProduction ? 8 : 5;
      const maxDelay = isProduction ? 12 : 8;
      const waitSeconds = baseDelay + Math.random() * (maxDelay - baseDelay);

      console.log(
        `[scrapeScholarProfile] Waiting ${waitSeconds.toFixed(1)}s before page ${page + 2}/${maxPages}`
      );
      await delay(waitSeconds * 1000);
    }
  }

  return { articles, profileName };
};

export const handleScrapeRoute = async (req, res) => {
  const { profileUrl, maxPages = 5 } = req.body ?? {};

  if (!profileUrl || !validateScholarUrl(profileUrl)) {
    return res.status(400).json({ message: "Provide a valid Google Scholar profile URL." });
  }

  const safePages = Math.min(Number(maxPages) || 5, MAX_PAGES);

  try {
    const { articles, profileName } = await scrapeScholarProfile(
      profileUrl.trim(),
      safePages
    );
    res.json({
      articles,
      meta: {
        total: articles.length,
        scrapedAt: new Date().toISOString(),
        profileName,
      },
    });
  } catch (error) {
    handleScrapeError(error, res, "/api/scrape");
  }
};

export const handleScrapePageRoute = async (req, res) => {
  const { profileUrl, start = 0 } = req.body ?? {};

  if (!profileUrl || !validateScholarUrl(profileUrl)) {
    return res.status(400).json({ message: "Provide a valid Google Scholar profile URL." });
  }

  const safeStart = Math.max(Number(start) || 0, 0);

  try {
    const page = await fetchScholarPage(profileUrl.trim(), safeStart);
    res.json(page);
  } catch (error) {
    handleScrapeError(error, res, "/api/scrape/page");
  }
};
