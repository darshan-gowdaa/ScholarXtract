// src/components/BulkModePage.jsx
import { useEffect, useMemo, useState } from "react";
import { motion as Motion } from "framer-motion";
import { ArrowLeft, Users } from "lucide-react";

import BulkUploadPanel from "./BulkUploadPanel.jsx";
import ResultTable from "./ResultTable.jsx";
import StatsPanel from "./StatsPanel.jsx";
import LoadingPanel from "./LoadingPanel.jsx";
import { QUOTES } from "../constants/appConstants.js";
import useBulkScholarQueue from "../hooks/useBulkScholarQueue.js";

const computeMetrics = (articles) => {
  const totalCitations = articles.reduce(
    (sum, article) => sum + Number(article.citedBy || 0),
    0
  );

  const buckets = new Map();
  articles.forEach((article) => {
    const year = Number(article.year);
    if (!Number.isFinite(year)) return;
    const citedCount = Number(article.citedBy || 0);
    const existing = buckets.get(year) ?? { publications: 0, citations: 0 };
    existing.publications += 1;
    if (Number.isFinite(citedCount)) existing.citations += citedCount;
    buckets.set(year, existing);
  });

  const yearlyStats = Array.from(buckets.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, stats]) => ({
      year,
      publications: stats.publications,
      citations: stats.citations,
    }));

  return { totalCitations, yearlyStats };
};

const BulkModePage = ({ onBack }) => {
  const {
    state: {
      batchJobs,
      isBatchRunning,
      batchDownloadReady,
      uploadError,
      completedJobs,
      runningJob,
      batchResults,
      bannerMessage,
    },
    actions: {
      handleWorkbookSelection,
      startBatchScrape,
      handleBatchDownload,
      resetBatch,
      removeJob,
    },
  } = useBulkScholarQueue("fast");

  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeProfileId, setActiveProfileId] = useState("all");
  const [profileSearch, setProfileSearch] = useState("");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoadingVisible, setIsLoadingVisible] = useState(true);
  const [hasAutoDownloaded, setHasAutoDownloaded] = useState(false);

  const totalJobs = batchJobs.length;

  const profiles = useMemo(
    () =>
      batchResults.map((result, index) => {
        const totalRecords = result.articles.length;
        const totalCitations = result.articles.reduce(
          (sum, article) => sum + Number(article.citedBy || 0),
          0
        );
        return {
          id: result.jobId || `profile-${index}`,
          label: result.profileName || `Profile ${index + 1}`,
          url: result.url,
          totalRecords,
          totalCitations,
        };
      }),
    [batchResults]
  );

  const filteredProfiles = useMemo(() => {
    const term = profileSearch.trim().toLowerCase();
    if (!term) return profiles;
    return profiles.filter((profile) =>
      profile.label.toLowerCase().includes(term)
    );
  }, [profiles, profileSearch]);

  const { articlesForView, profileNameForView, statsForView } = useMemo(() => {
    if (!batchResults.length) {
      return {
        articlesForView: [],
        profileNameForView: "",
        statsForView: { totalCitations: 0, yearlyStats: [] },
      };
    }

    if (activeProfileId === "all") {
      const merged = batchResults.flatMap((result) => result.articles);
      return {
        articlesForView: merged,
        profileNameForView: "All profiles (combined)",
        statsForView: computeMetrics(merged),
      };
    }

    const target = batchResults.find(
      (result) =>
        result.jobId === activeProfileId ||
        result.profileName === activeProfileId
    );
    if (!target) {
      const merged = batchResults.flatMap((result) => result.articles);
      return {
        articlesForView: merged,
        profileNameForView: "All profiles (combined)",
        statsForView: computeMetrics(merged),
      };
    }

    return {
      articlesForView: target.articles,
      profileNameForView: target.profileName || target.url,
      statsForView: computeMetrics(target.articles),
    };
  }, [activeProfileId, batchResults]);

  const filteredArticles = useMemo(() => {
    if (!activeYearFilter) return articlesForView;
    return articlesForView.filter(
      (article) => Number(article.year) === Number(activeYearFilter)
    );
  }, [articlesForView, activeYearFilter]);

  const quote = QUOTES[0];

  useEffect(() => {
    if (batchDownloadReady && !hasAutoDownloaded && batchResults.length) {
      handleBatchDownload();
      setHasAutoDownloaded(true);
    }
  }, [batchDownloadReady, batchResults, handleBatchDownload, hasAutoDownloaded]);

  const handleSelectFile = async (file) => {
    setHasAutoDownloaded(false);
    setIsLoadingVisible(true);
    await handleWorkbookSelection(file);
  };

  const handleResetBatch = () => {
    setHasAutoDownloaded(false);
    setIsLoadingVisible(true);
    resetBatch();
  };

  const handleStartBatch = () => {
    setIsLoadingVisible(true);
    startBatchScrape();
  };

  const currentProfileLabel =
    activeProfileId === "all"
      ? "All profiles (combined)"
      : profiles.find((profile) => profile.id === activeProfileId)?.label ||
        "Select profile";

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:bg-white/10 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to single profile
        </button>
        <div className="text-left sm:text-right">
          <p className="text-xs uppercase tracking-[0.25em] text-white/60">
            Bulk Excel mode
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-white">
            Queue many Scholar profiles and export once
          </h2>
        </div>
      </header>

      {bannerMessage && bannerMessage.type === "error" && (
        <Motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border px-4 py-3 text-sm ${
            bannerMessage.type === "error"
              ? "border-rose-400/60 bg-rose-500/15 text-rose-50"
              : bannerMessage.type === "success"
              ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-50"
              : "border-sky-400/60 bg-sky-500/10 text-sky-50"
          }`}
        >
          {bannerMessage.text}
        </Motion.div>
      )}

      <BulkUploadPanel
        scrapeModeLabel="Fast"
        batchJobs={batchJobs}
        uploadError={uploadError}
        isBatchRunning={isBatchRunning}
        runningJob={runningJob}
        completedJobs={completedJobs}
        batchDownloadReady={batchDownloadReady}
        onSelectFile={handleSelectFile}
        onStartBatch={handleStartBatch}
        onResetBatch={handleResetBatch}
        onDownloadBatch={handleBatchDownload}
      />

      {batchResults.length > 0 && (
        <section className="space-y-4 sm:space-y-5">
          <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2 text-sm text-white/70">
              <Users className="h-4 w-4 text-white/60" />
              <span>
                {profiles.length} profile
                {profiles.length === 1 ? "" : "s"} processed.
              </span>
            </div>
            <div className="relative w-full sm:w-80">
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((open) => !open)}
                className="flex w-full items-center justify-between rounded-2xl border border-white/20 bg-white/5 px-3 py-2 text-xs sm:text-sm font-semibold text-white/80 hover:border-white/40 hover:bg-white/10 transition"
              >
                <span className="truncate">{currentProfileLabel}</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                  Select profile
                </span>
              </button>

              {isProfileMenuOpen && (
                <Motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute right-0 z-20 mt-2 w-full rounded-2xl border border-white/20 bg-black/90 shadow-glass"
                >
                  <div className="px-3 pt-3 pb-2 border-b border-white/10">
                    <input
                      type="text"
                      value={profileSearch}
                      onChange={(event) => setProfileSearch(event.target.value)}
                      placeholder="Search profile…"
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-0 focus:border-white/40"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProfileId("all");
                        setIsProfileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                        activeProfileId === "all"
                          ? "bg-white text-black"
                          : "text-white/80 hover:bg-white/10"
                      }`}
                    >
                      <span>All profiles (combined)</span>
                    </button>
                    {filteredProfiles.map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          setActiveProfileId(profile.id);
                          setIsProfileMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                          activeProfileId === profile.id
                            ? "bg-white text-black"
                            : "text-white/80 hover:bg-white/10"
                        }`}
                      >
                        <span className="truncate">{profile.label}</span>
                        <span className="ml-2 text-[10px] text-white/40">
                          {profile.totalRecords} records
                        </span>
                      </button>
                    ))}
                  </div>
                </Motion.div>
              )}
            </div>
          </Motion.div>

          <StatsPanel
            articlesLength={articlesForView.length}
            totalCitations={statsForView.totalCitations}
            yearlyStats={statsForView.yearlyStats}
            activeYear={activeYearFilter}
            onSelectYear={setActiveYearFilter}
            scholarName={profileNameForView}
            downloadReady={batchDownloadReady}
            onDownload={handleBatchDownload}
          />

          <ResultTable
            articles={filteredArticles}
            totalCount={articlesForView.length}
            activeYear={activeYearFilter}
            onClearYearFilter={() => setActiveYearFilter(null)}
          />
        </section>
      )}

      {isBatchRunning && isLoadingVisible && (
        <LoadingPanel
          quote={quote}
          progressLogs={[
            totalJobs
              ? `[${completedJobs}/${totalJobs}] Batch scrape in progress…`
              : "Scraping queued Google Scholar profiles…",
            runningJob
              ? `→ Active: ${runningJob.profileName || runningJob.url}`
              : "→ Waiting for next profile…",
            "Contacting Google Scholar via ScraperAPI (rotating proxies)…",
            "Walking through result pages and collecting publications…",
          ]}
          onHide={() => setIsLoadingVisible(false)}
        />
      )}

      {isBatchRunning && !isLoadingVisible && (
        <button
          type="button"
          onClick={() => setIsLoadingVisible(true)}
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 hover:bg-black hover:text-white transition-colors"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Show loading panel
        </button>
      )}
    </div>
  );
};

export default BulkModePage;


