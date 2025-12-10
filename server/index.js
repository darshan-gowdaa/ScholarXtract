// server/index.js
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import * as cheerio from "cheerio";

dotenv.config();
import {
  enforceRequestSpacing,
  fetchWithScraperAPI,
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
  let usedProxy = false;

  try {
    response = await fetchWithScraperAPI(pageUrl);
    usedProxy = true;
    console.log(
      `[fetchScholarPage] Successfully fetched via ScraperAPI: ${pageUrl.substring(
        0,
        60
      )}...`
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
  const profileName = $("#gsc_prf_in").text().trim();
  return {
    articles: pageArticles,
    nextStart: start + 100,
    hasMore: pageArticles.length === 100,
    profileName,
    usedProxy,
    usedProxyKeyLabel: response?.scraperApiKeyLabel || null,
  };
};

const scrapeScholarProfile = async (profileUrl, maxPages, delayRange) => {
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

    if (page < maxPages - 1 && delayRange[1] > 0) {
      const isProduction = process.env.VERCEL === "1";
      const baseDelay = isProduction ? 8 : 5;
      const maxDelay = isProduction ? 12 : 8;
      const waitSeconds = baseDelay + Math.random() * (maxDelay - baseDelay);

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

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`,
    req.body && Object.keys(req.body).length ? JSON.stringify(req.body) : ""
  );
  next();
});

app.get("/api/health", (_, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

app.post("/api/scrape", async (req, res) => {
  const { profileUrl, maxPages = 5 } = req.body ?? {};

  if (!profileUrl || !profileUrl.includes("scholar.google.com")) {
    return res
      .status(400)
      .json({ message: "Provide a valid Google Scholar profile URL." });
  }

  const safePages = Math.min(Number(maxPages) || 5, MAX_PAGES);
  const delayRange = [0, 0];

  try {
    const { articles, profileName } = await scrapeScholarProfile(
      profileUrl.trim(),
      safePages,
      delayRange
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
    let status = 500;
    if (error.code === "CAPTCHA" || error.code === "THROTTLED") {
      status = 429;
    } else if (error.code === "BLOCKED" || error.code === "CREDITS_EXHAUSTED") {
      status = 403;
    } else if (error.code === "UNAVAILABLE") {
      status = 503;
    } else if (error.statusCode) {
      status = error.statusCode;
    }

    let message = error.message;

    if (error.code === "CREDITS_EXHAUSTED") {
      message = "Credits Exhausted contact developer";
    } else if (error.code === "PROXY_ERROR" && error.statusCode === 403) {
      const proxyLabel = error.proxyKeyLabel ? ` (${error.proxyKeyLabel})` : "";
      message =
        "ScraperAPI returned 403 — the proxy key seems blocked or out of credits. Try another key or rotate credentials" +
        proxyLabel;
    }

    if (status === 403 && process.env.VERCEL === "1" && error.code !== "CREDITS_EXHAUSTED") {
      if (error.usedProxyAttempt) {
        message =
          "Google Scholar blocked both direct and proxy attempts. This is a temporary ban - please try again in 30-60 minutes.";
      } else if (!process.env.WEB_SCRAPING_API_KEY) {
        message =
          "Google Scholar is blocking this Vercel IP. To fix this, set the WEB_SCRAPING_API_KEY environment variable to enable proxy scraping.";
      } else {
        message =
          "Google Scholar is blocking requests. Proxy is configured but being rate-limited. Try again in a few minutes.";
      }
    }

    console.error(
      "[/api/scrape] failed",
      JSON.stringify({
        status,
        code: error?.code,
        message: error?.message,
        stack: error?.stack,
        failedKeys: error?.failedKeys,
      })
    );
    res.status(status).json({
      message,
      code: error.code || "UNKNOWN",
    });
  }
});

app.post("/api/scrape/page", async (req, res) => {
  const { profileUrl, start = 0 } = req.body ?? {};

  if (!profileUrl || !profileUrl.includes("scholar.google.com")) {
    return res
      .status(400)
      .json({ message: "Provide a valid Google Scholar profile URL." });
  }

  const safeStart = Math.max(Number(start) || 0, 0);

  try {
    const page = await fetchScholarPage(profileUrl.trim(), safeStart);
    res.json(page);
  } catch (error) {
    let status = 500;
    if (error.code === "CAPTCHA" || error.code === "THROTTLED") {
      status = 429;
    } else if (error.code === "BLOCKED" || error.code === "CREDITS_EXHAUSTED") {
      status = 403;
    } else if (error.code === "UNAVAILABLE") {
      status = 503;
    } else if (error.statusCode) {
      status = error.statusCode;
    }

    let message = error.message;

    if (error.code === "CREDITS_EXHAUSTED") {
      message = "Credits Exhausted contact developer";
    } else if (error.code === "PROXY_ERROR" && error.statusCode === 403) {
      const proxyLabel = error.proxyKeyLabel ? ` (${error.proxyKeyLabel})` : "";
      message =
        "ScraperAPI returned 403 — the proxy key seems blocked or out of credits. Try another key or rotate credentials" +
        proxyLabel;
    }

    if (status === 403 && process.env.VERCEL === "1" && error.code !== "CREDITS_EXHAUSTED") {
      if (error.usedProxyAttempt) {
        message =
          "Google Scholar blocked both direct and proxy attempts. This is a temporary ban - please try again in 30-60 minutes.";
      } else if (!process.env.WEB_SCRAPING_API_KEY) {
        message =
          "Google Scholar is blocking this Vercel IP. To fix this, set the WEB_SCRAPING_API_KEY environment variable to enable proxy scraping.";
      } else {
        message =
          "Google Scholar is blocking requests. Proxy is configured but being rate-limited. Try again in a few minutes.";
      }
    }

    console.error(
      "[/api/scrape/page] failed",
      JSON.stringify({
        status,
        code: error?.code,
        message: error?.message,
        stack: error?.stack,
        failedKeys: error?.failedKeys,
      })
    );
    res.status(status).json({
      message,
      code: error.code || "UNKNOWN",
    });
  }
});

app.use((req, res) => {
  console.log("Unhandled route:", req.method, req.path, req.url);
  res.status(404).json({
    error: "Route not found",
    method: req.method,
    path: req.path,
    url: req.url,
  });
});

export default app;

if (process.env.VERCEL !== "1" && !process.env.LAMBDA_TASK_ROOT) {
  app.listen(PORT, () => {
    console.log(`Scholar extractor API ready on http://localhost:${PORT}`);
  });
}
