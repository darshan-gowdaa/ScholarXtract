import express from "express";
import cors from "cors";
import axios from "axios";
import * as cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 5050;
const BASE_URL = "https://scholar.google.com";
const MAX_PAGES = 20;

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Edg/121.0.0.0",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const randomUserAgent = () =>
  USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];

const getRandomHeaders = (referer = "https://scholar.google.com/") => ({
  "User-Agent": randomUserAgent(),
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
  "Accept-Language": "en-US,en;q=0.9",
  "Accept-Encoding": "gzip, deflate, br",
  "Cache-Control": "max-age=0",
  Pragma: "no-cache",
  Referer: referer,
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "same-origin",
  "Sec-Fetch-User": "?1",
  "Upgrade-Insecure-Requests": "1",
  Connection: "keep-alive",
  "Sec-Ch-Ua":
    '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
  "Sec-Ch-Ua-Mobile": "?0",
  "Sec-Ch-Ua-Platform": '"Windows"',
});

// Track request timing per IP/endpoint to avoid rate limiting
const requestTimings = {};

const getRequestKey = (profileUrl) => {
  try {
    const url = new URL(profileUrl);
    return url.hostname;
  } catch {
    return "unknown";
  }
};

const enforceRequestSpacing = async (profileUrl) => {
  const key = getRequestKey(profileUrl);
  const lastRequestTime = requestTimings[key] || 0;
  const timeSinceLastRequest = Date.now() - lastRequestTime;

  // Enforce minimum 5 seconds between ANY requests to Google Scholar in production
  const minSpacingMs = process.env.VERCEL === "1" ? 5000 : 1000;

  if (timeSinceLastRequest < minSpacingMs) {
    const waitTime = minSpacingMs - timeSinceLastRequest;
    console.log(
      `[enforceRequestSpacing] Waiting ${(waitTime / 1000).toFixed(
        1
      )}s before next request (production: ${process.env.VERCEL === "1"})`
    );
    await delay(waitTime);
  }

  requestTimings[key] = Date.now();
};

// Retry with exponential backoff for transient failures
const retryWithBackoff = async (fn, maxRetries = 2, initialDelayMs = 8000) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const isRetryable =
        error?.response?.status === 429 || error?.response?.status === 403;

      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }

      // Exponential backoff: 8s, 16s, 32s
      const backoffMs = initialDelayMs * Math.pow(2, attempt);
      console.log(
        `[retryWithBackoff] Attempt ${attempt + 1} failed with ${
          error?.response?.status
        }. Retrying in ${(backoffMs / 1000).toFixed(1)}s...`
      );
      await delay(backoffMs);
    }
  }

  throw lastError;
};

// Fetch using ScraperAPI as a fallback for 403 errors
const fetchWithScraperAPI = async (pageUrl) => {
  const scraperApiKey = process.env.SCRAPER_API_KEY;
  if (!scraperApiKey) {
    throw new Error(
      "ScraperAPI key not configured. Set SCRAPER_API_KEY environment variable."
    );
  }

  const payload = {
    api_key: scraperApiKey,
    url: pageUrl,
    render: "false", // Don't need JavaScript rendering for Scholar
    country_code: "us",
  };

  console.log(
    `[fetchWithScraperAPI] Using proxy for ${pageUrl.substring(0, 60)}...`
  );

  const response = await axios.get("http://api.scraperapi.com", {
    params: payload,
    timeout: 60000, // Longer timeout for proxy
    validateStatus: (status) => status === 200,
  });

  return response;
};

const buildPageUrl = (profileUrl, start) => {
  let url = profileUrl
    .replace(/[&?]cstart=\d+/g, "")
    .replace(/[&?]pagesize=\d+/g, "");
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}cstart=${start}&pagesize=100`;
};

const detectCaptcha = ($) => {
  const text = $.text().toLowerCase();
  return (
    $("#captcha-form").length > 0 ||
    $("#gs_captcha_ccl").length > 0 ||
    text.includes("why did this happen") ||
    text.includes("unusual traffic")
  );
};

const parseArticles = ($) => {
  const articles = [];
  $("tr.gsc_a_tr").each((_, row) => {
    const titleTag = $(row).find("a.gsc_a_at");
    const title = titleTag.text().trim();
    const articleLink = titleTag.attr("href")
      ? `${BASE_URL}${titleTag.attr("href")}`
      : "";

    const grayDivs = $(row).find("div.gs_gray");
    const authors = grayDivs.eq(0).text().trim();
    const journalSource = grayDivs.eq(1).text().trim();

    const citedTag = $(row).find("a.gsc_a_ac");
    const citedBy = citedTag.text().trim() || "0";
    const citedByLink = citedTag.attr("href")
      ? `${BASE_URL}${citedTag.attr("href")}`
      : "";

    const yearSpan = $(row).find("span.gsc_a_h");
    const year = yearSpan.text().trim();

    articles.push({
      title,
      authors,
      journalSource,
      citedBy,
      citedByLink,
      year,
      articleLink,
    });
  });
  return articles;
};

const fetchScholarPage = async (profileUrl, start = 0) => {
  const pageUrl = buildPageUrl(profileUrl, start);

  // Enforce request spacing BEFORE making the request
  await enforceRequestSpacing(profileUrl);

  let response;
  let usedProxy = false;

  try {
    response = await retryWithBackoff(
      async () => {
        return await axios.get(pageUrl, {
          headers: getRandomHeaders(pageUrl),
          timeout: 30000,
          validateStatus: (status) => status === 200,
          maxRedirects: 5,
          httpAgent: undefined,
          httpsAgent: undefined,
        });
      },
      1, // Only 1 retry before trying proxy
      8000
    );
  } catch (error) {
    const status = error?.response?.status;

    // If blocked (403), try with proxy as fallback
    if (status === 403 && process.env.VERCEL === "1") {
      console.log(
        "[fetchScholarPage] Got 403, attempting with ScraperAPI proxy..."
      );
      try {
        response = await fetchWithScraperAPI(pageUrl);
        usedProxy = true;
        console.log(
          "[fetchScholarPage] Proxy request succeeded after direct request failed"
        );
      } catch (proxyError) {
        console.error(
          "[fetchScholarPage] Proxy request also failed:",
          proxyError?.message
        );
        // Fall through to error handling below
        error.usedProxyAttempt = true;
        throw error;
      }
    } else {
      throw error;
    }
  }

  if (!response) {
    const err = new Error(
      "Google Scholar is blocking this Vercel IP. A proxy service is required for production."
    );
    err.code = "BLOCKED";
    err.statusCode = 403;
    throw err;
  }

  const $ = cheerio.load(response.data);

  if (detectCaptcha($)) {
    const error = new Error(
      "CAPTCHA detected. Please slow down or use a proxy."
    );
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

    // Add AGGRESSIVE delays between pages in production
    if (page < maxPages - 1 && delayRange[1] > 0) {
      const isProduction = process.env.VERCEL === "1";
      // Production: 20-30s, Local: 10-15s
      const baseDelay = isProduction ? 20 : 10;
      const maxDelay = isProduction ? 30 : 15;
      const waitSeconds = baseDelay + Math.random() * (maxDelay - baseDelay);

      console.log(
        `[scrapeScholarProfile] Waiting ${waitSeconds.toFixed(
          1
        )}s before page ${page + 2}/${maxPages} (production: ${isProduction})`
      );
      await delay(waitSeconds * 1000);
    }
  }

  return { articles, profileName };
};

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "1mb" }));

// CORS middleware already handles OPTIONS requests automatically
// No need for explicit OPTIONS handler

// Middleware to trace requests (helps debug serverless issues)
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
  const { profileUrl, maxPages = 5, delaySeconds = 10 } = req.body ?? {};

  if (!profileUrl || !profileUrl.includes("scholar.google.com")) {
    return res
      .status(400)
      .json({ message: "Provide a valid Google Scholar profile URL." });
  }

  const safePages = Math.min(Number(maxPages) || 5, MAX_PAGES);
  // Unused in new approach (handled by enforceRequestSpacing)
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
    // Map error codes to proper HTTP status codes
    let status = 500;
    if (error.code === "CAPTCHA" || error.code === "THROTTLED") {
      status = 429;
    } else if (error.code === "BLOCKED") {
      status = 403;
    } else if (error.code === "UNAVAILABLE") {
      status = 503;
    } else if (error.statusCode) {
      status = error.statusCode;
    }

    let message = error.message;
    
    // Enhanced error message for production blocking
    if (status === 403 && process.env.VERCEL === "1") {
      if (error.usedProxyAttempt) {
        message =
          "Google Scholar blocked both direct and proxy attempts. This is a temporary ban - please try again in 30-60 minutes.";
      } else if (!process.env.SCRAPER_API_KEY) {
        message =
          "Google Scholar is blocking this Vercel IP. To fix this, set the SCRAPER_API_KEY environment variable to enable proxy scraping.";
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
    // Map error codes to proper HTTP status codes
    let status = 500;
    if (error.code === "CAPTCHA" || error.code === "THROTTLED") {
      status = 429;
    } else if (error.code === "BLOCKED") {
      status = 403;
    } else if (error.code === "UNAVAILABLE") {
      status = 503;
    } else if (error.statusCode) {
      status = error.statusCode;
    }

    let message = error.message;
    
    // Enhanced error message for production blocking
    if (status === 403 && process.env.VERCEL === "1") {
      if (error.usedProxyAttempt) {
        message =
          "Google Scholar blocked both direct and proxy attempts. This is a temporary ban - please try again in 30-60 minutes.";
      } else if (!process.env.SCRAPER_API_KEY) {
        message =
          "Google Scholar is blocking this Vercel IP. To fix this, set the SCRAPER_API_KEY environment variable to enable proxy scraping.";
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
      })
    );
    res.status(status).json({
      message,
      code: error.code || "UNKNOWN",
    });
  }
});

// Catch-all route for debugging (should be last)
app.use((req, res) => {
  console.log("Unhandled route:", req.method, req.path, req.url);
  res.status(404).json({
    error: "Route not found",
    method: req.method,
    path: req.path,
    url: req.url,
  });
});

// Export app for serverless platforms (Vercel, etc.)
export default app;

// Only start server if not in serverless environment
if (process.env.VERCEL !== "1" && !process.env.LAMBDA_TASK_ROOT) {
  app.listen(PORT, () => {
    console.log(`Scholar extractor API ready on http://localhost:${PORT}`);
  });
}
