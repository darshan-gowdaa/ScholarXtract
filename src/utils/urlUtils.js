// src/utils/urlUtils.js

export const normalizeUrl = (value) => {
  if (typeof value !== "string") return "";
  const raw = String(value).trim();
  if (!raw) return "";

  const marker = "scholar.google.com/citations";
  const markerIndex = raw.indexOf(marker);
  if (markerIndex === -1) return "";

  // find start of URL
  let start = markerIndex;
  while (start > 0 && !/[\s,<"']/u.test(raw[start - 1])) {
    start -= 1;
  }

  let candidate = raw.slice(start);

  // cut off at separator
  const endMatch = candidate.search(/[\s>,")]/u);
  if (endMatch !== -1) {
    candidate = candidate.slice(0, endMatch);
  }

  // strip brackets
  candidate = candidate.replace(/^</u, "").replace(/>$/u, "");

  const url = candidate.trim();
  if (!url) return "";

  // ensure scheme exists
  if (!/^https?:\/\//iu.test(url)) {
    return `https://${url}`;
  }

  return url;
};
