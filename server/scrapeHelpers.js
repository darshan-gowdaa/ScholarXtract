import axios from "axios";
import * as cheerio from "cheerio";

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

// simple per-host timing to avoid hammering targets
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
  const minSpacingMs = 2000; // 2s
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

export const fetchWithWebScrapingAPI = async (pageUrl, retries = 3) => {
  const key = process.env.WEB_SCRAPING_API_KEY;
  if (!key) {
    const err = new Error(
      "WebScrapingAPI key not configured. Set WEB_SCRAPING_API_KEY environment variable in Vercel production settings."
    );
    err.code = "NO_PROXY_KEY";
    throw err;
  }

  const payload = {
    api_key: key,
    url: pageUrl,
    render: "false",
    device: "desktop",
  };

  // webscrapingapi endpoint
  const endpoint = "https://api.webscrapingapi.com/v1";

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await axios.get(endpoint, {
        params: payload,
        timeout: 60000,
        validateStatus: () => true, // Accept all statuses; handle errors manually
      });

      // Check if the response was successful (2xx)
      if (response.status >= 200 && response.status < 300) {
        return response;
      }

      // Handle rate limiting and service unavailable with retry
      if (
        (response.status === 429 || response.status === 503) &&
        attempt < retries - 1
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500; // Exponential backoff
        console.log(
          `[fetchWithWebScrapingAPI] Got ${
            response.status
          }, retrying in ${waitMs.toFixed(0)}ms (attempt ${
            attempt + 1
          }/${retries})`
        );
        await delay(waitMs);
        continue; // Retry
      }

      // Handle non-2xx responses
      const status = response.status;
      const body = response.data;
      const message =
        body && typeof body === "object"
          ? JSON.stringify(body)
          : `HTTP ${status}`;
      const e = new Error(`WebScrapingAPI error (${status}): ${message}`);
      e.code = "PROXY_ERROR";
      e.statusCode = status;
      e.proxyBody = body;
      throw e;
    } catch (err) {
      // If already a custom error, check if we should retry
      if (
        err.code === "PROXY_ERROR" &&
        (err.statusCode === 429 || err.statusCode === 503) &&
        attempt < retries - 1
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.log(
          `[fetchWithWebScrapingAPI] Retrying after error: ${
            err.message
          } (attempt ${attempt + 1}/${retries})`
        );
        await delay(waitMs);
        continue;
      }

      if (err.code === "PROXY_ERROR") throw err;

      // Handle axios/network errors - retry on network issues
      if (
        attempt < retries - 1 &&
        (err.code === "ECONNREFUSED" ||
          err.code === "ETIMEDOUT" ||
          err.code === "ENOTFOUND")
      ) {
        const waitMs = Math.pow(2, attempt) * 1000 + Math.random() * 500;
        console.log(
          `[fetchWithWebScrapingAPI] Network error, retrying in ${waitMs.toFixed(
            0
          )}ms: ${err.code}`
        );
        await delay(waitMs);
        continue;
      }

      // Non-retryable error
      const status = err?.response?.status;
      const body = err?.response?.data;
      const message =
        body && typeof body === "object"
          ? JSON.stringify(body)
          : err.message || "Proxy request failed";
      const e = new Error(
        `WebScrapingAPI error (${status || "network error"}): ${message}`
      );
      e.code = "PROXY_ERROR";
      e.statusCode = status || 502;
      e.proxyBody = body;
      throw e;
    }
  }

  // All retries exhausted
  const e = new Error("WebScrapingAPI unavailable after multiple retries");
  e.code = "PROXY_ERROR";
  e.statusCode = 503;
  throw e;
};
