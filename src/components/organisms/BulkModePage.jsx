// src/components/BulkModePage.jsx
import { useEffect, useMemo, useState, useRef } from "react";
import { motion as Motion } from "framer-motion";
import { Users, Download, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import BulkUploadPanel from "./BulkUploadPanel.jsx";
import BulkImportDialog from "./BulkImportDialog.jsx";
import ResultTable from "./ResultTable.jsx";
import StatsPanel from "./StatsPanel.jsx";
import LoadingPanel from "../molecules/LoadingPanel.jsx";
import { QUOTES, baseToastConfig } from "../../constants/appConstants.js";

const computeMetrics = (articles) => {
  const totalCitations = articles.reduce((sum, a) => sum + Number(a.citedBy || 0), 0);
  const buckets = new Map();
  
  articles.forEach((article) => {
    const year = Number(article.year);
    if (!Number.isFinite(year)) return;
    const existing = buckets.get(year) ?? { publications: 0, citations: 0 };
    existing.publications += 1;
    existing.citations += Number(article.citedBy || 0);
    buckets.set(year, existing);
  });

  return {
    totalCitations,
    yearlyStats: Array.from(buckets.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, stats]) => ({ year, ...stats }))
  };
};

const BulkModePage = ({ bulkQueue }) => {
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
      hasAutoDownloadedBatch,
    },
    actions: {
      handleWorkbookSelection,
      startBatchScrape,
      handleBatchDownload,
      resetBatch,
    },
  } = bulkQueue;

  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeProfileId, setActiveProfileId] = useState("all");
  const [profileSearch, setProfileSearch] = useState("");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoadingVisible, setIsLoadingVisible] = useState(true);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isRemoteCsvLoading, setIsRemoteCsvLoading] = useState(false);
  const profileMenuRef = useRef(null);
  const summaryRef = useRef(null);

  const deriveGoogleSheetTitle = async (url) => {
    try {
      const parsed = new URL(url);
      if (!parsed.hostname.includes("docs.google.com") || !parsed.pathname.includes("/spreadsheets/")) return "";
      const response = await fetch(url.replace(/\/pub(\?[^#]*)?$/u, "/edit"));
      if (!response.ok) return "";
      const html = await response.text();
      const match = html.match(/<title[^>]*>([^<]+)<\/title>/iu);
      return match ? match[1].trim().replace(/\s*-\s*Google Sheets$/iu, "").trim() : "";
    } catch {
      return "";
    }
  };

  const deriveFallbackNameFromUrl = (url) => {
    try {
      const parsed = new URL(url);
      const segments = parsed.pathname.split("/").filter(s => s && s.toLowerCase() !== "pub");
      const candidate = segments[segments.length - 1] || parsed.hostname;
      return decodeURIComponent(candidate).replace(/[-_]/g, " ").trim();
    } catch {
      return "remote-source";
    }
  };

  const deriveFileNameFromSource = async (source) => {
    let name = (source.label || source.name || "").toString().trim();
    if (!name) name = await deriveGoogleSheetTitle(source.url);
    if (!name) name = deriveFallbackNameFromUrl(source.url);
    return `${name || "remote-source"}.csv`;
  };

  const profiles = useMemo(
    () =>
      batchResults.map((result, i) => ({
        id: result.jobId || `profile-${i}`,
        label: result.profileName || `Profile ${i + 1}`,
        url: result.url,
        totalRecords: result.articles.length,
        totalCitations: result.articles.reduce((sum, a) => sum + Number(a.citedBy || 0), 0),
      })),
    [batchResults]
  );

  const filteredProfiles = useMemo(() => {
    const term = profileSearch.trim().toLowerCase();
    return term ? profiles.filter(p => p.label.toLowerCase().includes(term)) : profiles;
  }, [profiles, profileSearch]);

  const { articlesForView, profileNameForView, statsForView } = useMemo(() => {
    if (!batchResults.length) {
      return { articlesForView: [], profileNameForView: "", statsForView: { totalCitations: 0, yearlyStats: [] } };
    }

    if (activeProfileId === "all") {
      const merged = batchResults.flatMap(r => r.articles);
      return { articlesForView: merged, profileNameForView: "All profiles (combined)", statsForView: computeMetrics(merged) };
    }

    const target = batchResults.find(r => r.jobId === activeProfileId || r.profileName === activeProfileId);
    if (!target) {
      const merged = batchResults.flatMap(r => r.articles);
      return { articlesForView: merged, profileNameForView: "All profiles (combined)", statsForView: computeMetrics(merged) };
    }

    return { articlesForView: target.articles, profileNameForView: target.profileName || target.url, statsForView: computeMetrics(target.articles) };
  }, [activeProfileId, batchResults]);

  const filteredArticles = useMemo(
    () => activeYearFilter ? articlesForView.filter(a => Number(a.year) === Number(activeYearFilter)) : articlesForView,
    [articlesForView, activeYearFilter]
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isProfileMenuOpen]);

  useEffect(() => {
    if (batchResults.length && !isBatchRunning && summaryRef.current) {
      summaryRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [batchResults.length, isBatchRunning]);

  useEffect(() => {
    if (batchDownloadReady && !hasAutoDownloadedBatch && batchResults.length) {
      handleBatchDownload();
    }
  }, [batchDownloadReady, batchResults, handleBatchDownload, hasAutoDownloadedBatch]);

  const handleSelectFile = async (file) => {
    setIsLoadingVisible(true);
    setIsImportDialogOpen(false);
    await handleWorkbookSelection(file);
  };

  const handleImportCsvSource = async (source) => {
    if (!source?.url) return;
    setIsLoadingVisible(true);
    const startedAt = Date.now();
    setIsRemoteCsvLoading(true);

    try {
      const fileName = await deriveFileNameFromSource(source);
      const response = await fetch(source.url);
      if (!response.ok) throw new Error("Unable to download CSV from that URL.");

      const blob = await response.blob();
      const file = new File([blob], fileName, { type: blob.type || "text/csv" });
      await handleWorkbookSelection(file, { sourceId: source.id || null, sourceType: "remote-csv" });
      
      const remaining = Math.max(0, 3000 - (Date.now() - startedAt));
      if (remaining) await new Promise(res => setTimeout(res, remaining));
      
      setIsRemoteCsvLoading(false);
      setIsImportDialogOpen(false);
    } catch (error) {
      console.error("[BulkModePage] Failed to import CSV source", error);
      toast.error("Unable to fetch or read that CSV. Please verify the URL and try again.", baseToastConfig);
      setIsRemoteCsvLoading(false);
      setIsImportDialogOpen(false);
    }
  };

  const currentProfileLabel = activeProfileId === "all"
    ? "All profiles (combined)"
    : profiles.find(p => p.id === activeProfileId)?.label || "Select profile";

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {bannerMessage?.type === "error" && (
        <Motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-rose-400/60 bg-rose-500/15 text-rose-50 px-4 py-3 text-sm"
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
        onOpenImportDialog={() => setIsImportDialogOpen(true)}
        onStartBatch={() => { setIsLoadingVisible(true); startBatchScrape(); }}
        onResetBatch={() => { setIsLoadingVisible(true); resetBatch(); }}
        onDownloadBatch={handleBatchDownload}
      />

      <BulkImportDialog
        isOpen={isImportDialogOpen}
        onClose={() => setIsImportDialogOpen(false)}
        csvSources={[]}
        onImportFile={handleSelectFile}
        onImportCsvSource={handleImportCsvSource}
        isImporting={isBatchRunning}
      />

      {batchResults.length > 0 && (
        <section ref={summaryRef} className="space-y-4 sm:space-y-5">
          <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[28px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between sm:justify-start">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Scholar</p>
                <div className="flex items-center gap-2 text-sm text-white/70 sm:ml-auto">
                  <Users className="h-4 w-4 text-white/60" />
                  <span>{profiles.length} profile{profiles.length === 1 ? "" : "s"} processed.</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm" ref={profileMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileMenuOpen(o => !o)}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-xs sm:text-sm font-semibold text-white/90 hover:border-white/40 hover:bg-white/20 transition"
                  >
                    <span className="truncate">{currentProfileLabel}</span>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-white/60">Select profile</span>
                  </button>

                  {isProfileMenuOpen && (
                    <Motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute left-0 z-20 mt-2 w-full rounded-2xl border border-white/20 bg-black/90 shadow-glass"
                    >
                      <div className="px-3 pt-3 pb-2 border-b border-white/10">
                        <input
                          type="text"
                          value={profileSearch}
                          onChange={e => setProfileSearch(e.target.value)}
                          placeholder="Search profile…"
                          className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-0 focus:border-white/40"
                        />
                      </div>
                      <div className="max-h-64 overflow-y-auto py-1">
                        <button
                          type="button"
                          onClick={() => { setActiveProfileId("all"); setIsProfileMenuOpen(false); }}
                          className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                            activeProfileId === "all" ? "bg-white text-black" : "text-white/80 hover:bg-white/10"
                          }`}
                        >
                          <span>All profiles (combined)</span>
                        </button>
                        {filteredProfiles.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => { setActiveProfileId(p.id); setIsProfileMenuOpen(false); }}
                            className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                              activeProfileId === p.id ? "bg-white text-black" : "text-white/80 hover:bg-white/10"
                            }`}
                          >
                            <span className="truncate">{p.label}</span>
                            <span className="ml-2 text-[10px] text-white/40">{p.totalRecords} records</span>
                          </button>
                        ))}
                      </div>
                    </Motion.div>
                  )}
                </div>

                {batchDownloadReady && (
                  <button
                    type="button"
                    onClick={handleBatchDownload}
                    className="flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition hover:bg-emerald-400 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Excel</span>
                  </button>
                )}
              </div>
            </div>
          </Motion.div>

          <StatsPanel
            articlesLength={articlesForView.length}
            totalCitations={statsForView.totalCitations}
            yearlyStats={statsForView.yearlyStats}
            activeYear={activeYearFilter}
            onSelectYear={setActiveYearFilter}
            scholarName={null}
            downloadReady={false}
            onDownload={handleBatchDownload}
          />

          <ResultTable
            articles={filteredArticles}
            totalCount={articlesForView.length}
            activeYear={activeYearFilter}
            profileLabel={profileNameForView || "Scholar profile"}
            onClearYearFilter={() => setActiveYearFilter(null)}
          />
        </section>
      )}

      {isBatchRunning && isLoadingVisible && (
        <LoadingPanel
          quotes={QUOTES}
          progressLogs={[
            batchJobs.length ? `[${completedJobs}/${batchJobs.length}] Batch scrape in progress…` : "Scraping queued Google Scholar profiles…",
            runningJob ? `→ Active: ${runningJob.profileName || runningJob.url}` : "→ Waiting for next profile…",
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
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 hover:bg-black hover:text-white transition-colors animate-pulse"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Show loading panel
        </button>
      )}

      {isRemoteCsvLoading && (
        <div className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-emerald-50 shadow-[0_10px_30px_rgba(16,185,129,0.45)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Loading spreadsheet…</span>
        </div>
      )}
    </div>
  );
};

export default BulkModePage;