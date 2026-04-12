// src/hooks/useBulkScholarQueue.js
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { read, utils, writeFileXLSX } from "xlsx";

import {
  API_URL,
  MAX_PAGES,
  SCRAPE_MODES,
  sleep,
  baseToastConfig,
} from "../constants/appConstants.js";

const SUPPORTED_EXTENSIONS = /\.(xlsx|xls|csv)$/i;
const MAX_BATCH_LINKS = 25;

/**
 * Converts a raw server/network error message into a polished,
 * user-facing string with no internal jargon.
 */
const humanizeErrorMessage = (raw = "") => {
  if (!raw) return "An unexpected error occurred. Please try again.";

  const msg = raw.toLowerCase();

  // ScraperAPI credential issues
  if (msg.includes("invalid or expired") || msg.includes("no_proxy_key") || msg.includes("not configured")) {
    return "The scraping service credentials are not set up correctly. Please contact the administrator.";
  }

  // All keys exhausted
  if (msg.includes("exhausted") || msg.includes("credits_exhausted")) {
    return "All proxy API keys have been used up. Please contact the administrator to renew the credentials.";
  }

  // Rate limited or CAPTCHA
  if (msg.includes("rate-limit") || msg.includes("captcha") || msg.includes("throttl") || msg.includes("429")) {
    return "Google Scholar has temporarily rate-limited this request. Please wait 1–2 minutes before retrying.";
  }

  // IP / proxy blocked
  if (
    msg.includes("blocked") ||
    msg.includes("temporary ban") ||
    msg.includes("403") ||
    msg.includes("scraper")
  ) {
    return "Google Scholar blocked this request via the proxy. This is usually temporary — please retry after a minute.";
  }

  // ScraperAPI generic proxy error
  if (msg.includes("proxy") || msg.includes("scraperapi error")) {
    return "The proxy service encountered an error. Please try again shortly.";
  }

  // Network failures
  if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("econnrefused") || msg.includes("etimedout")) {
    return "A network error occurred. Please check your connection and try again.";
  }

  // Google Scholar unavailable
  if (msg.includes("unavailable") || msg.includes("503")) {
    return "Google Scholar appears to be temporarily unavailable. Please try again in a few minutes.";
  }

  // Fallback — return the server's already-friendly message if it doesn't look technical
  if (raw.length < 200 && !raw.includes("Error:") && !msg.includes("http ")) {
    return raw;
  }

  return "An unexpected error occurred while scraping this profile. Please try again.";
};


const normalizeUrl = (value) => {
  if (typeof value !== "string") return "";
  const raw = String(value).trim();
  if (!raw) return "";

  // Only continue if the cell contains a Scholar citations URL somewhere.
  const marker = "scholar.google.com/citations";
  const markerIndex = raw.indexOf(marker);
  if (markerIndex === -1) return "";

  // Walk backwards from the marker to include the 'http(s)://...' part,
  // stopping at separators like space, comma, angle bracket, or quote.
  let start = markerIndex;
  while (start > 0 && !/[\s,<"']/u.test(raw[start - 1])) {
    start -= 1;
  }

  let candidate = raw.slice(start);

  // Cut off anything after the URL: stop at the first separator.
  const endMatch = candidate.search(/[\s>,")]/u);
  if (endMatch !== -1) {
    candidate = candidate.slice(0, endMatch);
  }

  // Strip wrapping angle brackets if present, e.g. <https://...>
  candidate = candidate.replace(/^</u, "").replace(/>$/u, "");

  const url = candidate.trim();
  if (!url) return "";

  // Ensure it starts with a scheme so fetch() and backend receive a clean URL.
  if (!/^https?:\/\//iu.test(url)) {
    return `https://${url}`;
  }

  return url;
};

const sanitizeSheetName = (label, fallbackIndex) => {
  if (label && label.trim()) {
    return label
      .trim()
      .replace(/[^a-z0-9\s-]/gi, "")
      .slice(0, 28);
  }
  return `Profile_${fallbackIndex}`;
};

const buildWorkbookFileName = () => {
  const now = new Date();
  const date = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getFullYear()).slice(-2)}`;
  const time = now.toTimeString().split(' ')[0].replace(/:/g, '');
  return `ScholarXtract_Bulk_Report_${date}_${time}.xlsx`;
};

const useBulkScholarQueue = (scrapeMode) => {
  const [batchJobs, setBatchJobs] = useState([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchDownloadReady, setBatchDownloadReady] = useState(false);
  const [hasAutoDownloadedBatch, setHasAutoDownloadedBatch] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [batchResults, setBatchResults] = useState([]);
  const [bannerMessage, setBannerMessage] = useState(null);
  // ID of the most recently settled job — drives row-flash & scroll-to in the UI
  const [lastCompletedJobId, setLastCompletedJobId] = useState(null);

  // Always-current ref so startBatchScrape never closes over a stale snapshot
  const batchJobsRef = useRef(batchJobs);
  useEffect(() => { batchJobsRef.current = batchJobs; }, [batchJobs]);

  const completedJobs = useMemo(
    () => batchJobs.filter((job) => job.status === "success").length,
    [batchJobs]
  );

  const runningJob = useMemo(
    () => batchJobs.find((job) => job.status === "running"),
    [batchJobs]
  );

  const resetBatch = useCallback(() => {
    setBatchJobs([]);
    setBatchResults([]);
    setBatchDownloadReady(false);
    setHasAutoDownloadedBatch(false);
    setUploadError("");
    setBannerMessage(null);
    setLastCompletedJobId(null);
  }, []);

  const removeJob = useCallback((jobId) => {
    setBatchJobs((prev) => prev.filter((job) => job.id !== jobId));
  }, []);

  const handleWorkbookSelection = useCallback(async (file, options = {}) => {
    const {
      sourceId = null,
      sourceType = "file-upload",
      onImported,
    } = options;
    if (!file) return;

    if (!SUPPORTED_EXTENSIONS.test(file.name)) {
      try {
        toast.error(
          "Please upload an Excel or CSV file (.xlsx, .xls, .csv).",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
      return;
    }

    try {
      setUploadError("");
      setBannerMessage(null);
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer);
      const entriesByUrl = new Map();

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = utils.sheet_to_json(sheet, { header: 1, defval: "" });
        rows.forEach((row) => {
          row.forEach((cell, columnIndex) => {
            const url = normalizeUrl(cell);
            if (!url) return;

            // Try to grab a human-readable label from a neighbor cell in the same row.
            let labelCandidate = "";
            const neighbors = [
              row[columnIndex - 1],
              row[columnIndex + 1],
            ].filter((value) => typeof value === "string" && value.trim());

            for (const candidate of neighbors) {
              if (!normalizeUrl(candidate)) {
                labelCandidate = String(candidate).trim();
                break;
              }
            }

            // Fallback for CSV rows where the entire "S.No,Name,URL" is in a single cell,
            // e.g. "1,Puneeth,<https://scholar.google.com/citations?...>"
            if (!labelCandidate && typeof cell === "string") {
              const beforeUrl = cell.split("scholar.google.com/citations")[0];
              if (beforeUrl) {
                const parts = beforeUrl
                  .split(",")
                  .map((part) => String(part).trim())
                  .filter(Boolean);

                // Walk from right to left and pick the first token that looks like a name:
                // - not a URL fragment
                // - not just a number (S.No)
                // - not something that normalizes to a Scholar URL
                for (let index = parts.length - 1; index >= 0; index -= 1) {
                  const token = parts[index];
                  if (!token) continue;

                  const lower = token.toLowerCase();
                  const looksLikeUrl =
                    lower.startsWith("http://") ||
                    lower.startsWith("https://") ||
                    lower.startsWith("<http://") ||
                    lower.startsWith("<https://") ||
                    lower.includes("scholar.google.com");
                  const isNumber = /^[0-9]+$/u.test(token);

                  if (looksLikeUrl || isNumber || normalizeUrl(token)) {
                    continue;
                  }

                  labelCandidate = token;
                  break;
                }
              }
            }

            if (!entriesByUrl.has(url)) {
              entriesByUrl.set(url, {
                url,
                label: labelCandidate,
              });
            }
          });
        });
      });

      const uniqueEntries = Array.from(entriesByUrl.values());
      if (!uniqueEntries.length) {
        setBatchJobs([]);
        setBatchResults([]);
        setBatchDownloadReady(false);
        setUploadError("No Google Scholar profile links found in that file.");
        try {
          toast.error(
            "No Google Scholar profile links were detected. Make sure at least one cell contains a full citations URL.",
            {
              ...baseToastConfig,
            }
          );
        } catch {
          /* ignore toast errors */
        }
        return;
      }

      if (uniqueEntries.length > MAX_BATCH_LINKS) {
        const message = `Found ${uniqueEntries.length} links. Only the first ${MAX_BATCH_LINKS} will be queued.`;
        setUploadError(message);
        try {
          toast.warn(message, {
            ...baseToastConfig,
          });
        } catch {
          /* ignore toast errors */
        }
      } else {
        setUploadError("");
      }
      try {
        toast.info(
          `Queued ${Math.min(
            uniqueEntries.length,
            MAX_BATCH_LINKS
          )} profile link(s). Start the batch when you're ready.`,
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }

      const selected = uniqueEntries.slice(0, MAX_BATCH_LINKS);
      const timestamp = Date.now();

      if (typeof onImported === "function") {
        onImported({
          rows: selected,
          sourceId,
          sourceType,
        });
      }

      setBatchJobs(
        selected.map((entry, index) => ({
          id: `${timestamp}-${index}`,
          // Ensure any lingering whitespace around links is removed
          url: typeof entry.url === "string" ? entry.url.trim() : entry.url,
          status: "pending",
          profileName:
            typeof entry.label === "string" ? entry.label.trim() : entry.label || "",
          records: 0,
          error: "",
        }))
      );
      setBatchResults([]);
      setBatchDownloadReady(false);
      setHasAutoDownloadedBatch(false);
    } catch (error) {
      console.error("[useBulkScholarQueue] Failed to parse workbook", error);
      try {
        toast.error(
          "Unable to read that workbook. Try exporting again or upload a simpler sheet with just the profile URLs.",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
    }
  }, []);

  const startBatchScrape = useCallback(async () => {
    if (!batchJobsRef.current.length) {
      try {
        toast.error(
          "Upload a workbook with at least one Google Scholar profile link before starting the batch.",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
      return;
    }

    if (isBatchRunning) return;

    setIsBatchRunning(true);
    setBatchDownloadReady(false);
    setHasAutoDownloadedBatch(false);
    setBatchResults([]);
    setBatchJobs((prev) =>
      prev.map((job) => ({ ...job, status: "pending", error: "" }))
    );

    const jobSnapshot = [...batchJobsRef.current];
    const results = [];
    const cooldownSeconds = SCRAPE_MODES[scrapeMode]?.delaySeconds ?? 0;

    for (let index = 0; index < jobSnapshot.length; index += 1) {
      const job = jobSnapshot[index];
      setBatchJobs((prev) =>
        prev.map((entry) =>
          entry.id === job.id ? { ...entry, status: "running" } : entry
        )
      );

      // Hard timeout: abort if the server hasn't responded within 90 seconds.
      // This prevents one stalled profile from freezing the entire queue.
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90_000);

      try {
        const response = await fetch(`${API_URL}/api/scrape`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // maxPages limits the worst-case wait time
          body: JSON.stringify({ profileUrl: job.url, maxPages: MAX_PAGES }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorPayload = await response.json().catch(() => ({}));
          throw new Error(
            errorPayload.message || "Unable to scrape this profile right now."
          );
        }

        const payload = await response.json();
        const articles = payload.articles ?? [];
        const profileName = payload.meta?.profileName || "";

        results.push({
          jobId: job.id,
          url: job.url,
          profileName: profileName || job.url,
          articles,
        });

        setBatchJobs((prev) =>
          prev.map((entry) =>
            entry.id === job.id
              ? {
                  ...entry,
                  status: "success",
                  profileName,
                  records: articles.length,
                }
              : entry
          )
        );
        setLastCompletedJobId(job.id);
      } catch (error) {
        clearTimeout(timeoutId);
        const rawMsg =
          error.name === "AbortError"
            ? "Request timed out after 90 seconds. Google Scholar may be under heavy load — please retry this profile."
            : error.message;
        const friendlyError = humanizeErrorMessage(rawMsg);
        setBatchJobs((prev) =>
          prev.map((entry) =>
            entry.id === job.id
              ? {
                  ...entry,
                  status: "error",
                  error: friendlyError,
                }
              : entry
          )
        );
        setLastCompletedJobId(job.id);
      }

      const shouldPause = index < jobSnapshot.length - 1;
      if (shouldPause && cooldownSeconds > 0) {
        await sleep(cooldownSeconds * 1000);
      }
    }

    setBatchResults(results);
    setIsBatchRunning(false);
    if (results.some((item) => item.articles.length)) {
      setBatchDownloadReady(true);
      setHasAutoDownloadedBatch(false);
      try {
        toast.success(
          "Batch complete. You can inspect the profiles below or download the combined Excel workbook.",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
    } else {
      try {
        toast.error(
          "Batch finished but no profiles were successfully scraped.",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
    }
  }, [isBatchRunning, scrapeMode]);

  const handleBatchDownload = useCallback(async (format = 'xlsx') => {
    if (!batchResults.length) {
      try {
        toast.error(
          "Run a batch scrape before attempting to download the workbook.",
          { ...baseToastConfig }
        );
      } catch {
        /* ignore toast errors */
      }
      return;
    }

    if (!batchDownloadReady) return;

    if (format === 'xlsx') {
      const workbook = utils.book_new();

      const summarySheet = utils.json_to_sheet(
        batchJobs.map((job, index) => ({
          "#": index + 1,
          Status: job.status.toUpperCase(),
          "Profile Name": job.profileName || "-",
          "Profile URL": job.url,
          "Records Pulled": job.records,
          "Last Error": job.error || "",
        }))
      );
      utils.book_append_sheet(workbook, summarySheet, "Summary");

      batchResults.forEach((result, index) => {
        if (!result.articles.length) return;
        const formatted = result.articles.map((article, idx) => ({
          "#": idx + 1,
          Page: Math.floor(idx / 100) + 1,
          Title: article.title,
          Authors: article.authors,
          Source: article.journalSource,
          "Cited By": String(article.citedBy || ""),
          Year: String(article.year || ""),
          "Article Link": article.articleLink,
          "Citations Link": article.citedByLink,
        }));
        const sheet = utils.json_to_sheet(formatted);
        const label = sanitizeSheetName(result.profileName, index + 1);
        utils.book_append_sheet(workbook, sheet, label || `Profile_${index + 1}`);
      });

      writeFileXLSX(workbook, buildWorkbookFileName());
      setHasAutoDownloadedBatch(true);
      try {
        toast.success("Download completed.", { ...baseToastConfig });
      } catch {
        /* ignore toast errors */
      }
    } else {
      // PDF or CSV: we flatten all profiles into one table
      const flatData = [];
      batchResults.forEach((result) => {
        if (!result.articles.length) return;
        result.articles.forEach((article, idx) => {
           flatData.push({
             "Profile": result.profileName || "Unknown",
             "#": idx + 1,
             "Title": article.title,
             "Authors": article.authors,
             "Source": article.journalSource,
             "Cited By": String(article.citedBy || ""),
             "Year": String(article.year || ""),
             "Article Link": article.articleLink,
             "Citations Link": article.citedByLink,
           });
        });
      });
      
      if (!flatData.length) {
         toast.error("No records found to export.", { ...baseToastConfig });
         return;
      }

      const { executeExport } = await import("../utils/exportUtils.js");
      const baseFilename = buildWorkbookFileName().replace(/\.xlsx$/, "");
      await executeExport(flatData, format, baseFilename, Object.keys(flatData[0]));
      
      setHasAutoDownloadedBatch(true);
      toast.success("Download completed.", { ...baseToastConfig });
    }
  }, [batchDownloadReady, batchJobs, batchResults]);

  return {
    state: {
      batchJobs,
      isBatchRunning,
      batchDownloadReady,
      uploadError,
      completedJobs,
      runningJob,
      batchResults,
      bannerMessage,
      hasAutoDownloadedBatch,
      lastCompletedJobId,
    },
    actions: {
      handleWorkbookSelection,
      startBatchScrape,
      handleBatchDownload,
      resetBatch,
      removeJob,
    },
  };
};

export default useBulkScholarQueue;
