// src/utils/errorUtils.js

// make error message friendly
export const humanizeErrorMessage = (raw = "") => {
  if (!raw) return "An unexpected error occurred. Please try again.";

  const msg = raw.toLowerCase();

  if (msg.includes("invalid or expired") || msg.includes("no_proxy_key") || msg.includes("not configured")) {
    return "The scraping service credentials are not set up correctly. Please contact the administrator.";
  }

  if (msg.includes("exhausted") || msg.includes("credits_exhausted")) {
    return "All proxy API keys have been used up. Please contact the administrator to renew the credentials.";
  }

  if (msg.includes("rate-limit") || msg.includes("captcha") || msg.includes("throttl") || msg.includes("429")) {
    return "Google Scholar has temporarily rate-limited this request. Please wait 1–2 minutes before retrying.";
  }

  if (
    msg.includes("blocked") ||
    msg.includes("temporary ban") ||
    msg.includes("403") ||
    msg.includes("scraper")
  ) {
    return "Google Scholar blocked this request via the proxy. This is usually temporary — please retry after a minute.";
  }

  if (msg.includes("proxy") || msg.includes("scraperapi error")) {
    return "The proxy service encountered an error. Please try again shortly.";
  }

  if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("econnrefused") || msg.includes("etimedout")) {
    return "A network error occurred. Please check your connection and try again.";
  }

  if (msg.includes("unavailable") || msg.includes("503")) {
    return "Google Scholar appears to be temporarily unavailable. Please try again in a few minutes.";
  }

  // pass through simple server messages
  if (raw.length < 200 && !raw.includes("Error:") && !msg.includes("http ")) {
    return raw;
  }

  return "An unexpected error occurred while scraping this profile. Please try again.";
};
