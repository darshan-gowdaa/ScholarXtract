// src/hooks/useScholarScraper.js
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import {
  API_URL,
  MAX_PAGES,
  SCRAPE_MODES,
  baseToastConfig,
  sleep,
} from "../constants/appConstants.js";

const useScholarScraper = () => {
  const [profileUrl, setProfileUrl] = useState("");
  const [scrapeMode, setScrapeMode] = useState("fast");
  // derived — avoids extra render on mode change
  const delaySeconds = useMemo(
    () => SCRAPE_MODES[scrapeMode]?.delaySeconds ?? 0,
    [scrapeMode]
  );
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progressLogs, setProgressLogs] = useState([]);
  const [downloadReady, setDownloadReady] = useState(false);
  const [scholarName, setScholarName] = useState("");

  const milestoneRef = useRef(0);

  const hasArticles = Boolean(articles.length);
  const hasUrlInput = Boolean(profileUrl.trim());

  const totalCitations = useMemo(
    () =>
      articles.reduce((sum, article) => sum + Number(article.citedBy || 0), 0),
    [articles]
  );

  const yearlyStats = useMemo(() => {
    if (!articles.length) return [];

    const buckets = new Map();

    articles.forEach((article) => {
      const year = Number(article.year);
      if (!Number.isFinite(year)) return;

      const citedCount = Number(article.citedBy || 0);
      const existing = buckets.get(year) ?? { publications: 0, citations: 0 };

      existing.publications += 1;
      if (Number.isFinite(citedCount)) {
        existing.citations += citedCount;
      }

      buckets.set(year, existing);
    });

    return Array.from(buckets.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, stats]) => ({
        year,
        publications: stats.publications,
        citations: stats.citations,
      }));
  }, [articles]);



  // Drop the download flag if the form is cleared.
  useEffect(() => {
    if (!hasUrlInput) {
      setDownloadReady(false);
    }
  }, [hasUrlInput]);

  // keep last few logs to avoid noisy UI
  const pushLog = useCallback((message) => {
    setProgressLogs((prev) => [...prev.slice(-7), message]);
  }, []);

  // toast every 5 new records
  const announceMilestones = useCallback((count) => {
    const reached = Math.floor(count / 5);
    if (reached <= milestoneRef.current) return;

    const updates = [];
    for (let step = milestoneRef.current + 1; step <= reached; step += 1) {
      updates.push(`Fetched ${step * 5} records`);
    }
    milestoneRef.current = reached;
    setProgressLogs((prev) => [...prev.slice(-7), ...updates]);
  }, []);

  // safe XLSX filename from scholar name
  const getDownloadFileName = useCallback(() => {
    const now = new Date();
    const date = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getFullYear()).slice(-2)}`;
    const fallback = "Profile_Extraction";
    
    if (!scholarName) return `ScholarXtract_${fallback}_${date}.xlsx`;
    
    let safeName = scholarName.trim()
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("_")
      .replace(/[^a-zA-Z0-9_]/g, "");
      
    if (!safeName) safeName = fallback;
    
    return `ScholarXtract_${safeName}_${date}.xlsx`;
  }, [scholarName]);

  // main scrape flow
  const handleScrape = useCallback(
    async (event) => {
      event.preventDefault();
      const normalizedUrl = profileUrl.trim();
      if (!normalizedUrl) {
        toast.error("Drop a Google Scholar profile URL to get started.", {
          ...baseToastConfig,
        });
        return;
      }

      setProgressLogs(["Spinning up secure session…"]);
      setIsLoading(true);
      setDownloadReady(false);
      setScholarName("");
      setArticles([]);
      milestoneRef.current = 0;

      try {
        let aggregated = [];
        let start = 0;

        for (let page = 0; page < MAX_PAGES; page += 1) {
          pushLog(`Requesting page ${page + 1}/${MAX_PAGES}`);
          const response = await fetch(`${API_URL}/api/scrape/page`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profileUrl: normalizedUrl, start }),
          });

          if (!response.ok) {
            const errorPayload = await response.json().catch(() => ({}));
            throw new Error(
              errorPayload.message || "Unable to fetch profile data right now."
            );
          }

          const payload = await response.json();
          if (payload.usedProxyKeyLabel) {
            console.log(
              `[ScholarScraper] Proxy key used: ${payload.usedProxyKeyLabel}`
            );
          }
          const pageArticles = payload.articles ?? [];
          aggregated = [...aggregated, ...pageArticles];
          announceMilestones(aggregated.length);
          pushLog(`Fetched ${aggregated.length} total so far`);
          if (payload.profileName) {
            setScholarName((prev) => prev || payload.profileName);
          }

          if (!payload.hasMore) break;
          start = payload.nextStart ?? start + 100;

          if (page < MAX_PAGES - 1 && delaySeconds > 0) {
            pushLog(`Cooling down ${delaySeconds}s to avoid blocks`);
            await sleep(delaySeconds * 1000);
          }
        }

        setArticles(aggregated);
        setDownloadReady(true);
        toast.success(`Pulled ${aggregated.length} publications.`, {
          ...baseToastConfig,
        });
      } catch (error) {
        let msg = error.message || "Something unusual happened. Please try again.";
        if (msg.includes("ScraperAPI") || msg.includes("50") || msg.includes("BLOCKED")) {
          msg = "Google Scholar's scrape guards blocked this request. It's a temporary hold—just wait ~60s and retry.";
        } else if (msg.toLowerCase().includes("exhausted") || msg.includes("NO_PROXY") || msg.includes("Credits")) {
          msg = "Proxy limits exhausted. The scraping layer needs a new API key rotation.";
        } else if (msg.toLowerCase().includes("failed to fetch") || msg.includes("Network")) {
          msg = "Network instability. Please ensure your connection is solid and retry.";
        } else if (msg.includes("CAPTCHA")) {
          msg = "Google Scholar popped a Captcha! Switching your IP proxy usually fixes this.";
        }

        toast.error(msg, { ...baseToastConfig });
      } finally {
        setIsLoading(false);
      }
    },
    [announceMilestones, delaySeconds, profileUrl, pushLog]
  );

  // export articles
  const handleDownload = useCallback(async (format = 'xlsx') => {
    if (!articles.length) {
      toast.info("Scrape first, download later.", { ...baseToastConfig });
      return;
    }

    if (!downloadReady) {
      toast.info("Preparing data… hang tight for the download link.", {
        ...baseToastConfig,
      });
      return;
    }

    const formatted = articles.map((article) => ({
      Title: article.title,
      Authors: article.authors,
      "Journal / Source": article.journalSource,
      "Cited By": String(article.citedBy || ""),
      Year: String(article.year || ""),
      "Article Link": article.articleLink,
      "Citations Link": article.citedByLink,
    }));

    const { executeExport } = await import("../utils/exportUtils.js");
    const baseFilename = getDownloadFileName().replace(/\.xlsx$/, "");
    await executeExport(formatted, format, baseFilename, Object.keys(formatted[0] || {}));
    
    setDownloadReady(false);
    toast.success("Export ready. Check your downloads.", {
      ...baseToastConfig,
    });
  }, [articles, downloadReady, getDownloadFileName]);

  return {
    state: {
      profileUrl,
      delaySeconds,
      articles,
      isLoading,
      progressLogs,
      downloadReady,
      scholarName,
      totalCitations,
      yearlyStats,
      hasUrlInput,
      hasArticles,
      scrapeMode,
    },
    setters: {
      setProfileUrl,
      setScrapeMode,
    },
    actions: {
      handleScrape,
      handleDownload,
    },
  };
};

export default useScholarScraper;
