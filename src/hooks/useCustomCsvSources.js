// src/hooks/useCustomCsvSources.js
import { useState, useCallback } from "react";

const STORAGE_KEY = "scholarxtract.customCsvSources";

export const deriveNameFromUrl = (url) => {
  if (!url) return "Custom CSV";
  try {
    const parsed = new URL(url);
    const pathSegments = parsed.pathname.split("/").filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1] || parsed.hostname;
    return decodeURIComponent(lastSegment)
      .replace(/[-_]/g, " ")
      .trim();
  } catch {
    return url.trim() || "Custom CSV";
  }
};

export const isValidGoogleCsvLink = (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  const hostOk =
    parsed.hostname.includes("docs.google.com") &&
    parsed.pathname.includes("/spreadsheets/");
  const isPub = parsed.pathname.includes("/pub");
  const hasCsvOutput =
    parsed.searchParams.get("output") === "csv" ||
    parsed.href.includes("/pub?output=csv");

  return hostOk && isPub && hasCsvOutput;
};

export const useCustomCsvSources = (onSourcesChange) => {
  const [sources, setSources] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (err) {
      console.error("Failed to parse sources", err);
    }
    return [];
  });

  const persistSources = useCallback((newSources) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSources));
    } catch (err) {
      console.error("Failed to persist sources", err);
    }
    setSources(newSources);
    if (typeof onSourcesChange === "function") {
      onSourcesChange(newSources);
    }
  }, [onSourcesChange]);

  return { sources, persistSources };
};
