// server/scrapeHelpers.js
import axios from "axios";

export const BASE_URL = "https://scholar.google.com";

export const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Edg/121.0.0.0",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
];

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const randomUserAgent = () =>
  USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];

export const getRandomHeaders = (referer = "https://scholar.google.com/") => ({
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

const requestTimings = new Map();
const getRequestKey = (profileUrl) => {
  try {
    const url = new URL(profileUrl);
    return url.hostname;
  } catch {
    return "unknown";
  }
};

export const enforceRequestSpacing = async (profileUrl) => {
  const key = getRequestKey(profileUrl);
  const lastRequestTime = requestTimings.get(key) ?? 0;
  const timeSinceLastRequest = Date.now() - lastRequestTime;
  const minSpacingMs = 2000;
  if (timeSinceLastRequest < minSpacingMs) {
    await delay(minSpacingMs - timeSinceLastRequest);
  }
  requestTimings.set(key, Date.now());
  
  if (requestTimings.size > 200) {
    // O(n) scan — no need to sort the entire map just to delete one entry
    let oldestKey = null;
    let oldestTime = Infinity;
    for (const [k, t] of requestTimings) {
      if (t < oldestTime) { oldestTime = t; oldestKey = k; }
    }
    if (oldestKey !== null) requestTimings.delete(oldestKey);
  }
};

export const buildPageUrl = (profileUrl, start) => {
  let url = profileUrl
    .replace(/[&?]cstart=\d+/g, "")
    .replace(/[&?]pagesize=\d+/g, "");
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}cstart=${start}&pagesize=100`;
};

export const detectCaptcha = ($) => {
  const text = $.text().toLowerCase();
  return (
    $("#captcha-form").length > 0 ||
    $("#gs_captcha_ccl").length > 0 ||
    text.includes("why did this happen") ||
    text.includes("unusual traffic")
  );
};

export const parseArticles = ($) => {
  const articles = [];
  $("tr.gsc_a_tr").each((_, row) => {
    const titleTag = $(row).find("a.gsc_a_at");
    const title = titleTag.text().trim();
    const titleHref = titleTag.attr("href");
    const articleLink = titleHref
      ? titleHref.startsWith("http")
        ? titleHref
        : `${BASE_URL}${titleHref}`
      : "";
      
    const grayDivs = $(row).find("div.gs_gray");
    const authors = grayDivs.eq(0).text().trim();
    const journalSource = grayDivs.eq(1).text().trim();
    
    const citedTag = $(row).find("a.gsc_a_ac");
    const citedBy = citedTag.text().trim() || "0";
    
    const citedHref = citedTag.attr("href");
    const citedByLink = citedHref
      ? citedHref.startsWith("http")
        ? citedHref
        : `${BASE_URL}${citedHref}`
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

const getAllScraperApiKeys = () => {
  const envKeys = [
    { value: process.env.SCRAPER_API_KEY, label: "SCRAPER_API_KEY" },
    { value: process.env.SCRAPER_API_KEY2, label: "SCRAPER_API_KEY2" },
    { value: process.env.SCRAPER_API_KEY3, label: "SCRAPER_API_KEY3" },
    { value: process.env.SCRAPER_API_KEY4, label: "SCRAPER_API_KEY4" },
    { value: process.env.SCRAPER_API_KEY5, label: "SCRAPER_API_KEY5" },
    { value: process.env.SCRAPER_API_KEY6, label: "SCRAPER_API_KEY6" },
    { value: process.env.SCRAPER_API_KEY7, label: "SCRAPER_API_KEY7" },
    { value: process.env.SCRAPER_API_KEY8, label: "SCRAPER_API_KEY8" },
  ].filter((entry) => Boolean(entry.value));
  return envKeys;
};



export const fetchWithScraperAPI = async (pageUrl, retries = 3) => {
  const endpoint = "https://api.scraperapi.com";
  const allKeys = getAllScraperApiKeys();

  if (!allKeys.length) {
    const err = new Error(
      "ScraperAPI keys not configured. Provide at least one SCRAPER_API_KEY env."
    );
    err.code = "NO_PROXY_KEY";
    throw err;
  }

  // Shuffle keys to randomize order, but try all of them
  const shuffledKeys = [...allKeys].sort(() => Math.random() - 0.5);
  const failedKeys = [];

  // Try each key with retries
  for (let keyIndex = 0; keyIndex < shuffledKeys.length; keyIndex += 1) {
    const apiKeyEntry = shuffledKeys[keyIndex];

    for (let attempt = 0; attempt < retries; attempt += 1) {
      console.log(
        `[fetchWithScraperAPI] Using ${apiKeyEntry.label} (key ${keyIndex + 1}/${shuffledKeys.length}, attempt ${attempt + 1}/${retries})`
      );

      const payload = {
        api_key: apiKeyEntry.value,
        url: pageUrl,
      };

      try {
        const response = await axios.get(endpoint, {
          params: payload,
          timeout: 60000,
          validateStatus: () => true,
        });
        response.scraperApiKeyLabel = apiKeyEntry.label;

        if (response.status >= 200 && response.status < 300) {
          console.log(
            `[fetchWithScraperAPI] Success with ${apiKeyEntry.label}`
          );
          return response;
        }

        // Handle rate limiting - retry with same key
        if (response.status === 429 || response.status === 503) {
          if (attempt < retries - 1) {
            const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
            console.log(
              `[fetchWithScraperAPI] ${response.status} from ScraperAPI, retrying ${apiKeyEntry.label} in ${waitMs.toFixed(0)}ms`
            );
            await delay(waitMs);
            continue;
          }
        }

        // 401 = invalid API key, 403 = blocked/credits exhausted — try next key
        if (response.status === 401 || response.status === 403) {
          const reason = response.status === 401 ? "invalid API key (401)" : "blocked/credits exhausted (403)";
          console.log(
            `[fetchWithScraperAPI] ${apiKeyEntry.label} returned ${reason}, trying next key`
          );
          failedKeys.push(apiKeyEntry.label);
          break; // Break out of retry loop, try next key
        }

        // Other errors - extract a clean single-level message, then throw
        const status = response.status;
        const body = response.data;
        // Avoid double-wrapping: if body already has a message string, use it directly
        const rawMsg =
          body && typeof body === "object" && typeof body.message === "string"
            ? body.message
            : body && typeof body === "object"
            ? JSON.stringify(body)
            : `HTTP ${status}`;
        const e = new Error(`ScraperAPI error (${status}): ${rawMsg}`);
        e.code = "PROXY_ERROR";
        e.statusCode = status;
        e.proxyBody = body;
        e.proxyKeyLabel = apiKeyEntry.label;
        throw e;
      } catch (err) {
        // Network errors - retry with same key
        if (
          (err.code === "ECONNREFUSED" ||
            err.code === "ETIMEDOUT" ||
            err.code === "ENOTFOUND") &&
          attempt < retries - 1
        ) {
          const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
          console.log(
            `[fetchWithScraperAPI] Network error ${err.code} with ${apiKeyEntry.label}, retrying in ${waitMs.toFixed(0)}ms`
          );
          await delay(waitMs);
          continue;
        }

        // If it's a 403 error, try next key
        const status = err?.response?.status || err?.statusCode;
        if (status === 403) {
          console.log(
            `[fetchWithScraperAPI] ${apiKeyEntry.label} failed with 403, trying next key`
          );
          failedKeys.push(apiKeyEntry.label);
          // If there are more keys, try the next one
          if (keyIndex < shuffledKeys.length - 1) {
            break; // Break out of retry loop, try next key
          }
          // This was the last key, all keys exhausted
          const e = new Error("All ScraperAPI keys exhausted");
          e.code = "CREDITS_EXHAUSTED";
          e.statusCode = 403;
          e.failedKeys = failedKeys;
          throw e;
        }

        // For other errors (non-403), don't try next key - just throw
        const body = err?.response?.data || err?.proxyBody;
        const message =
          body && typeof body === "object"
            ? JSON.stringify(body)
            : err.message || "Proxy request failed";
        const e = new Error(
          `ScraperAPI error (${status || "network error"}): ${message}`
        );
        e.code = "PROXY_ERROR";
        e.statusCode = status || 502;
        e.proxyBody = body;
        e.proxyKeyLabel = apiKeyEntry.label;
        e.failedKeys = failedKeys;
        throw e;
      }
    }
  }

  // All keys exhausted
  const e = new Error("All ScraperAPI keys exhausted");
  e.code = "CREDITS_EXHAUSTED";
  e.statusCode = 403;
  e.failedKeys = failedKeys;
  throw e;
};
