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

const requestTimings = {};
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
  const lastRequestTime = requestTimings[key] || 0;
  const timeSinceLastRequest = Date.now() - lastRequestTime;
  const minSpacingMs = 2000;
  if (timeSinceLastRequest < minSpacingMs) {
    await delay(minSpacingMs - timeSinceLastRequest);
  }
  requestTimings[key] = Date.now();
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

const getRandomScraperApiKey = () => {
  const envKeys = [
    { value: process.env.SCRAPER_API_KEY, label: "SCRAPER_API_KEY" },
    { value: process.env.SCRAPER_API_KEY2, label: "SCRAPER_API_KEY2" },
    { value: process.env.SCRAPER_API_KEY3, label: "SCRAPER_API_KEY3" },
    { value: process.env.SCRAPER_API_KEY4, label: "SCRAPER_API_KEY4" },
    { value: process.env.SCRAPER_API_KEY5, label: "SCRAPER_API_KEY5" },
  ].filter((entry) => Boolean(entry.value));
  if (!envKeys.length) {
    return null;
  }
  return envKeys[Math.floor(Math.random() * envKeys.length)];
};

export const fetchWithScraperAPI = async (pageUrl, retries = 3) => {
  const endpoint = "https://api.scraperapi.com";

  for (let attempt = 0; attempt < retries; attempt += 1) {
    const apiKeyEntry = getRandomScraperApiKey();
    if (!apiKeyEntry) {
      const err = new Error(
        "ScraperAPI keys not configured. Provide at least one SCRAPER_API_KEY env (SCRAPER_API_KEY..SCRAPER_API_KEY4)."
      );
      err.code = "NO_PROXY_KEY";
      throw err;
    }

    console.log(
      `[fetchWithScraperAPI] Using ${apiKeyEntry.label} (attempt ${
        attempt + 1
      }/${retries})`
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
        return response;
      }

      if (
        (response.status === 429 || response.status === 503) &&
        attempt < retries - 1
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.log(
          `[fetchWithScraperAPI] ${
            response.status
          } from ScraperAPI, retrying in ${waitMs.toFixed(0)}ms (attempt ${
            attempt + 1
          }/${retries})`
        );
        await delay(waitMs);
        continue;
      }

      const status = response.status;
      const body = response.data;
      const msg =
        body && typeof body === "object"
          ? JSON.stringify(body)
          : `HTTP ${status}`;
      const e = new Error(`ScraperAPI error (${status}): ${msg}`);
      e.code = "PROXY_ERROR";
      e.statusCode = status;
      e.proxyBody = body;
      e.proxyKeyLabel = apiKeyEntry.label;
      throw e;
    } catch (err) {
      if (err.code === "PROXY_ERROR") {
        // Preserve the original proxy error without re-wrapping so status/code survive.
        err.proxyKeyLabel = err.proxyKeyLabel || apiKeyEntry.label;
        throw err;
      }

      if (
        err.code === "PROXY_ERROR" &&
        (err.statusCode === 429 || err.statusCode === 503) &&
        attempt < retries - 1
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.log(
          `[fetchWithScraperAPI] Proxy error, retrying in ${waitMs.toFixed(
            0
          )}ms (attempt ${attempt + 1}/${retries}): ${err.message}`
        );
        await delay(waitMs);
        continue;
      }

      if (
        attempt < retries - 1 &&
        (err.code === "ECONNREFUSED" ||
          err.code === "ETIMEDOUT" ||
          err.code === "ENOTFOUND")
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.log(
          `[fetchWithScraperAPI] Network error ${
            err.code
          }, retrying in ${waitMs.toFixed(0)}ms`
        );
        await delay(waitMs);
        continue;
      }

      const status = err?.response?.status;
      const body = err?.response?.data;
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
      throw e;
    }
  }

  const e = new Error("ScraperAPI unavailable after multiple retries");
  e.code = "PROXY_ERROR";
  e.statusCode = 503;
  throw e;
};
