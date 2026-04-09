// server/utils/errorHelper.js
export const handleScrapeError = (error, res, endpointLabel) => {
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
    `[${endpointLabel}] failed`,
    JSON.stringify({
      status,
      code: error?.code,
      message: error?.message,
      stack: error?.stack,
      failedKeys: error?.failedKeys,
    })
  );

  return res.status(status).json({
    message,
    code: error.code || "UNKNOWN",
  });
};
