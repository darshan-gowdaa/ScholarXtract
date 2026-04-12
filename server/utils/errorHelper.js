// server/utils/errorHelper.js

/**
 * Maps a raw error to a professional, user-friendly message and HTTP status
 * then writes the JSON response. Always call this at the end of a route handler.
 */
export const handleScrapeError = (error, res, endpointLabel) => {
  // --- Determine HTTP status ---
  let status = 500;

  if (error.code === "CAPTCHA" || error.code === "THROTTLED") {
    status = 429;
  } else if (error.code === "CREDITS_EXHAUSTED" || error.code === "BLOCKED") {
    status = 403;
  } else if (error.code === "UNAVAILABLE") {
    status = 503;
  } else if (error.statusCode === 401) {
    // Invalid API key
    status = 401;
  } else if (error.statusCode) {
    status = error.statusCode;
  }

  // --- Build a clean, user-facing message ---
  let message;

  switch (error.code) {
    case "CREDITS_EXHAUSTED":
      // All configured ScraperAPI keys failed or ran out of credits
      message =
        "All proxy API keys have been exhausted. Please contact the administrator to rotate or top up the ScraperAPI credentials.";
      break;

    case "NO_PROXY_KEY":
      // No SCRAPER_API_KEY* env vars configured at all
      message =
        "The scraping service is not configured. Please set a valid SCRAPER_API_KEY environment variable and redeploy.";
      break;

    case "CAPTCHA":
    case "THROTTLED":
      message =
        "Google Scholar has temporarily rate-limited this request. Please wait 1–2 minutes and try again.";
      break;

    case "BLOCKED":
      if (error.usedProxyAttempt) {
        message =
          "Google Scholar blocked both the direct connection and the proxy. This is a temporary IP ban — please try again in 30–60 minutes.";
      } else {
        message =
          "Google Scholar is blocking requests from this server. Enabling a proxy (SCRAPER_API_KEY) usually resolves this.";
      }
      break;

    case "UNAVAILABLE":
      message =
        "Google Scholar appears to be temporarily unavailable. Please try again in a few minutes.";
      break;

    case "PROXY_ERROR": {
      const proxyLabel = error.proxyKeyLabel ? ` (key: ${error.proxyKeyLabel})` : "";
      if (error.statusCode === 401) {
        message =
          `A ScraperAPI key is invalid or expired${proxyLabel}. Please verify the SCRAPER_API_KEY environment variable and redeploy.`;
      } else if (error.statusCode === 403) {
        message =
          `The proxy key was rejected by ScraperAPI – it may be blocked or out of credits${proxyLabel}. Try rotating to a fresh key.`;
      } else {
        message =
          `The proxy request failed with an unexpected error (HTTP ${error.statusCode || "unknown"})${proxyLabel}. Please try again shortly.`;
      }
      break;
    }

    default:
      // Network / unexpected errors — avoid leaking raw stack traces
      if (
        error.message &&
        (error.message.includes("ECONNREFUSED") ||
          error.message.includes("ETIMEDOUT") ||
          error.message.includes("ENOTFOUND"))
      ) {
        message =
          "A network error occurred while reaching Google Scholar. Please check your connection and try again.";
      } else {
        message =
          "An unexpected error occurred while scraping the profile. Please try again. If the problem persists, contact the administrator.";
      }
  }

  // Log full details server-side for debugging (never sent to the client)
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
