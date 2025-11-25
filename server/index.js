import express from "express";
import cors from "cors";
import axios from "axios";
import * as cheerio from "cheerio";
import {
  getRandomHeaders,
  enforceRequestSpacing,
  fetchWithWebScrapingAPI,
  buildPageUrl,
  detectCaptcha,
  parseArticles,
  delay,
} from "./scrapeHelpers.js";

const app = express();
const PORT = process.env.PORT || 5050;
const MAX_PAGES = 20;

const fetchScholarPage = async (profileUrl, start = 0) => {
  const pageUrl = buildPageUrl(profileUrl, start);
  await enforceRequestSpacing(profileUrl);

  let response;
  try {
    response = await fetchWithWebScrapingAPI(pageUrl);
    console.log(
      `[fetchScholarPage] Successfully fetched via WebScrapingAPI: ${pageUrl.substring(
        0,
        60
      )}...`
    );
  } catch (error) {
    console.error(
      "[fetchScholarPage] WebScrapingAPI request failed",
      JSON.stringify({
        pageUrl,
        status: error?.response?.status,
        error: error?.message,
        code: error?.code,
      })
    );
    throw error;
  }

  if (!response) {
    const err = new Error(
      "Failed to fetch page from Google Scholar via proxy."
    );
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
  return {
    articles: pageArticles,
    nextStart: start + 100,
    hasMore: pageArticles.length === 100,
    profileName: $("#gsc_prf_in").text().trim(),
    usedProxy: true,
  };
};

const scrapeScholarProfile = async (profileUrl, maxPages) => {
  const articles = [];
  let start = 0,
    profileName = "";

  for (let page = 0; page < maxPages; page++) {
    const {
      articles: pageArticles,
      nextStart,
      hasMore,
      profileName: currentProfileName,
    } = await fetchScholarPage(profileUrl, start);

    if (!profileName && currentProfileName) profileName = currentProfileName;
    if (pageArticles.length === 0) break;
    articles.push(...pageArticles);
    if (!hasMore) break;
    start = nextStart;

    if (page < maxPages - 1) {
      const isProduction = process.env.VERCEL === "1";
      const waitSeconds =
        (isProduction ? 8 : 5) + Math.random() * (isProduction ? 4 : 3);
      console.log(
        `[scrapeScholarProfile] Waiting ${waitSeconds.toFixed(
          1
        )}s before page ${page + 2}/${maxPages}`
      );
      await delay(waitSeconds * 1000);
    }
  }

  return { articles, profileName };
};

const mapErrorStatus = (error) => {
  if (error.code === "NO_PROXY_KEY") return 500; // Server error: missing config
  if (error.code === "CAPTCHA" || error.code === "THROTTLED") return 429;
  if (error.code === "BLOCKED") return 403;
  if (error.code === "UNAVAILABLE") return 503;
  if (error.code === "PROXY_ERROR") return 503; // Service unavailable from proxy
  return error.statusCode || 500;
};

const enhanceErrorMessage = (error, status) => {
  if (error.code === "NO_PROXY_KEY") {
    return "Server configuration error: WebScrapingAPI key is not set. Contact the administrator.";
  }
  if (error.code === "PROXY_ERROR" && error.statusCode === 503) {
    return "Proxy service is temporarily overloaded. This usually resolves quickly. Please try again in 10-15 seconds.";
  }
  if (error.code === "PROXY_ERROR") {
    return "Proxy service temporarily unavailable. Please try again in a moment.";
  }
  if (status === 403 && process.env.VERCEL === "1") {
    return "Google Scholar blocked this request. Try again in a few minutes or switch to a different network.";
  }
  return error.message || "Unable to fetch profile data right now.";
};

const handleScraperError = (endpoint, error, res) => {
  const status = mapErrorStatus(error);
  const message = enhanceErrorMessage(error, status);
  console.error(
    `[${endpoint}] failed with status ${status}`,
    JSON.stringify(
      {
        code: error?.code,
        message: error?.message,
        statusCode: error?.statusCode,
        proxyBody: error?.proxyBody,
      },
      null,
      2
    )
  );
  res.status(status).json({ message, code: error.code || "UNKNOWN" });
};

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`,
    req.body && Object.keys(req.body).length ? JSON.stringify(req.body) : ""
  );
  next();
});

app.get("/api/health", (_, res) =>
  res.json({ ok: true, timestamp: Date.now() })
);

app.post("/api/scrape", async (req, res) => {
  const { profileUrl, maxPages = 5 } = req.body ?? {};

  if (!profileUrl || !profileUrl.includes("scholar.google.com")) {
    return res
      .status(400)
      .json({ message: "Provide a valid Google Scholar profile URL." });
  }

  try {
    const { articles, profileName } = await scrapeScholarProfile(
      profileUrl.trim(),
      Math.min(Number(maxPages) || 5, MAX_PAGES)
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
    handleScraperError("/api/scrape", error, res);
  }
});

app.post("/api/scrape/page", async (req, res) => {
  const { profileUrl, start = 0 } = req.body ?? {};

  if (!profileUrl || !profileUrl.includes("scholar.google.com")) {
    return res
      .status(400)
      .json({ message: "Provide a valid Google Scholar profile URL." });
  }

  try {
    const page = await fetchScholarPage(
      profileUrl.trim(),
      Math.max(Number(start) || 0, 0)
    );
    res.json(page);
  } catch (error) {
    handleScraperError("/api/scrape/page", error, res);
  }
});

app.use((req, res) => {
  console.log("Unhandled route:", req.method, req.path, req.url);
  res
    .status(404)
    .json({
      error: "Route not found",
      method: req.method,
      path: req.path,
      url: req.url,
    });
});

export default app;

if (process.env.VERCEL !== "1" && !process.env.LAMBDA_TASK_ROOT) {
  app.listen(PORT, () =>
    console.log(`Scholar extractor API ready on http://localhost:${PORT}`)
  );
}
