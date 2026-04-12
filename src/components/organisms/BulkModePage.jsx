// src/components/BulkModePage.jsx
import { useEffect, useMemo, useState, useRef } from "react";
import { motion as Motion } from "framer-motion";
import { Users, Download, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import BulkUploadPanel from "./BulkUploadPanel.jsx";
import BulkImportDialog from "./BulkImportDialog.jsx";
import ResultTable from "./ResultTable.jsx";
import StatsPanel from "./StatsPanel.jsx";
import { ResultsSection } from "./ResultsSection.jsx";
import { baseToastConfig } from "../../constants/appConstants.js";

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
      .map(([year, stats]) => ({ year, ...stats })),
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
      _hasAutoDownloadedBatch,
      lastCompletedJobId,
    },
    actions: {
      handleWorkbookSelection,
      startBatchScrape,
      handleBatchDownload,
      resetBatch,
      removeJob,
    },
  } = bulkQueue;

  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeProfileId, setActiveProfileId] = useState("all");
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isRemoteCsvLoading, setIsRemoteCsvLoading] = useState(false);
  const [pulseSummary, setPulseSummary] = useState(false);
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
      const segments = parsed.pathname.split("/").filter((s) => s && s.toLowerCase() !== "pub");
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

  // Memoize the merged article list separately so computeMetrics
  // doesn't re-run on profile-picker interactions when mode is "all"
  const mergedArticles = useMemo(
    () => batchResults.flatMap((r) => r.articles),
    [batchResults]
  );

  const { articlesForView, profileNameForView, statsForView } = useMemo(() => {
    if (!batchResults.length) {
      return { articlesForView: [], profileNameForView: "", statsForView: { totalCitations: 0, yearlyStats: [] } };
    }
    if (activeProfileId === "all") {
      return { articlesForView: mergedArticles, profileNameForView: "All profiles (combined)", statsForView: computeMetrics(mergedArticles) };
    }
    const target = batchResults.find((r) => r.jobId === activeProfileId || r.profileName === activeProfileId);
    if (!target) {
      return { articlesForView: mergedArticles, profileNameForView: "All profiles (combined)", statsForView: computeMetrics(mergedArticles) };
    }
    return {
      articlesForView: target.articles,
      profileNameForView: target.profileName || target.url,
      statsForView: computeMetrics(target.articles),
    };
  }, [activeProfileId, batchResults, mergedArticles]);


  // scroll to summary when done
  useEffect(() => {
    if (batchResults.length && !isBatchRunning && summaryRef.current) {
      setTimeout(() => {
        summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        setPulseSummary(true);
        setTimeout(() => setPulseSummary(false), 2000);
      }, 200);
    }
  }, [batchResults.length, isBatchRunning]);

  // Auto-download removed per requirement.

  const handleSelectFile = async (file) => {
    setIsImportDialogOpen(false);
    await handleWorkbookSelection(file);
  };

  const handleImportCsvSource = async (source) => {
    if (!source?.url) return;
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
      if (remaining) await new Promise((res) => setTimeout(res, remaining));
      setIsRemoteCsvLoading(false);
      setIsImportDialogOpen(false);
    } catch (error) {
      console.error("[BulkModePage] Failed to import CSV source", error);
      toast.error("Unable to fetch or read that CSV. Please verify the URL and try again.", baseToastConfig);
      setIsRemoteCsvLoading(false);
      setIsImportDialogOpen(false);
    }
  };


  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Error banner */}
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
        batchJobs={batchJobs}
        uploadError={uploadError}
        isBatchRunning={isBatchRunning}
        runningJob={runningJob}
        completedJobs={completedJobs}
        batchDownloadReady={batchDownloadReady}
        lastCompletedJobId={lastCompletedJobId}
        onOpenImportDialog={() => setIsImportDialogOpen(true)}
        onStartBatch={startBatchScrape}
        onResetBatch={resetBatch}
        onDownloadBatch={handleBatchDownload}
        onRemoveJob={removeJob}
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
        <ResultsSection
          ref={summaryRef}
          profiles={profiles}
          activeProfileId={activeProfileId}
          onSelectProfile={setActiveProfileId}
          articlesForView={articlesForView}
          profileNameForView={profileNameForView}
          statsForView={statsForView}
          activeYearFilter={activeYearFilter}
          onSelectYear={setActiveYearFilter}
          onClearYearFilter={() => setActiveYearFilter(null)}
          onDownload={handleBatchDownload}
          downloadReady={batchDownloadReady}
          StatsPanel={StatsPanel}
          ResultTable={ResultTable}
          pulse={pulseSummary}
        />
      )}

      {/* Remote spreadsheet import loading pill */}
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