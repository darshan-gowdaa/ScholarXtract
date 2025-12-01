// src/hooks/useBulkScholarQueue.js
import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { read, utils, writeFileXLSX } from "xlsx";

import {
  API_URL,
  SCRAPE_MODES,
  sleep,
  baseToastConfig,
} from "../constants/appConstants.js";

const SUPPORTED_EXTENSIONS = /\.(xlsx|xls|csv)$/i;
const MAX_BATCH_LINKS = 25;

const normalizeUrl = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (!trimmed.includes("scholar.google.com/citations")) return "";
  return trimmed;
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
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  return `scholar-batch-${stamp}.xlsx`;
};

const useBulkScholarQueue = (scrapeMode) => {
  const [batchJobs, setBatchJobs] = useState([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchDownloadReady, setBatchDownloadReady] = useState(false);
  const [hasAutoDownloadedBatch, setHasAutoDownloadedBatch] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [batchResults, setBatchResults] = useState([]);
  const [bannerMessage, setBannerMessage] = useState(null);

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
  }, []);

  const removeJob = useCallback((jobId) => {
    setBatchJobs((prev) => prev.filter((job) => job.id !== jobId));
  }, []);

  const handleWorkbookSelection = useCallback(async (file) => {
    if (!file) return;

    if (!SUPPORTED_EXTENSIONS.test(file.name)) {
      setBannerMessage({
        type: "error",
        text: "Please upload an Excel or CSV file (.xlsx, .xls, .csv).",
      });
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
        setBannerMessage({
          type: "error",
          text: "No Google Scholar profile links were detected. Make sure at least one cell contains a full citations URL.",
        });
        return;
      }

      if (uniqueEntries.length > MAX_BATCH_LINKS) {
        setUploadError(
          `Found ${uniqueEntries.length} links. Only the first ${MAX_BATCH_LINKS} will be queued.`
        );
      } else {
        setUploadError("");
      }
      setBannerMessage({
        type: "info",
        text: `Queued ${Math.min(
          uniqueEntries.length,
          MAX_BATCH_LINKS
        )} profile link(s). Start the batch when you're ready.`,
      });

      const selected = uniqueEntries.slice(0, MAX_BATCH_LINKS);
      const timestamp = Date.now();
      setBatchJobs(
        selected.map((entry, index) => ({
          id: `${timestamp}-${index}`,
          url: entry.url,
          status: "pending",
          profileName: entry.label || "",
          records: 0,
          error: "",
        }))
      );
      setBatchResults([]);
      setBatchDownloadReady(false);
      setHasAutoDownloadedBatch(false);
    } catch (error) {
      console.error("[useBulkScholarQueue] Failed to parse workbook", error);
      setBannerMessage({
        type: "error",
        text: "Unable to read that workbook. Try exporting again or upload a simpler sheet with just the profile URLs.",
      });
    }
  }, []);

  const startBatchScrape = useCallback(async () => {
    if (!batchJobs.length) {
      setBannerMessage({
        type: "error",
        text: "Upload a workbook with at least one Google Scholar profile link before starting the batch.",
      });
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

    const jobSnapshot = [...batchJobs];
    const results = [];
    const cooldownSeconds = SCRAPE_MODES[scrapeMode]?.delaySeconds ?? 0;

    for (let index = 0; index < jobSnapshot.length; index += 1) {
      const job = jobSnapshot[index];
      setBatchJobs((prev) =>
        prev.map((entry) =>
          entry.id === job.id ? { ...entry, status: "running" } : entry
        )
      );

      try {
        const response = await fetch(`${API_URL}/api/scrape`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileUrl: job.url, maxPages: 20 }),
        });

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
      } catch (error) {
        setBatchJobs((prev) =>
          prev.map((entry) =>
            entry.id === job.id
              ? {
                  ...entry,
                  status: "error",
                  error: error.message,
                }
              : entry
          )
        );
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
      setBannerMessage({
        type: "success",
        text: "Batch complete. You can inspect the profiles below or download the combined Excel workbook.",
      });
      try {
        toast.success("Download completed.", {
          ...baseToastConfig,
        });
      } catch (e) {
        /* ignore toast errors in non-UI contexts */
      }
    } else {
      setBannerMessage({
        type: "error",
        text: "Batch finished, but all profiles failed to scrape. Hover individual rows to see their error messages.",
      });
      try {
        toast.error(
          "Batch finished but no profiles were successfully scraped.",
          {
            ...baseToastConfig,
          }
        );
      } catch (e) {}
    }
  }, [batchJobs, isBatchRunning, scrapeMode]);

  const handleBatchDownload = useCallback(() => {
    if (!batchResults.length) {
      setBannerMessage({
        type: "error",
        text: "Run a batch scrape before attempting to download the workbook.",
      });
      return;
    }

    if (!batchDownloadReady) return;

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
        "Cited By": article.citedBy,
        Year: article.year,
        "Article Link": article.articleLink,
        "Citations Link": article.citedByLink,
      }));
      const sheet = utils.json_to_sheet(formatted);
      const label = sanitizeSheetName(result.profileName, index + 1);
      utils.book_append_sheet(workbook, sheet, label || `Profile_${index + 1}`);
    });

    writeFileXLSX(workbook, buildWorkbookFileName());
    setHasAutoDownloadedBatch(true);
    setBannerMessage({
      type: "success",
      text: "Workbook saved. Check your browser downloads to open it in Excel.",
    });
    try {
      toast.success("Download completed.", {
        ...baseToastConfig,
      });
    } catch (e) {}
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
