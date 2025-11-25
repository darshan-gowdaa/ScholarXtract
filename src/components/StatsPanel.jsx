// src/components/StatsPanel.jsx
import { forwardRef, useEffect, useState } from "react";
import { motion as Motion } from "framer-motion";
import { Download } from "lucide-react";
import StatCard from "./StatCard.jsx";

const StatsPanel = forwardRef(
  (
    {
      articlesLength,
      totalCitations,
      latestYear,
      scholarName,
      downloadReady,
      onDownload,
    },
    ref
  ) => {
    const [showDownloadFlash, setShowDownloadFlash] = useState(false);

    // Blink the download button when new data is ready.
    useEffect(() => {
      if (!downloadReady) {
        setShowDownloadFlash(false);
        return undefined;
      }

      setShowDownloadFlash(true);
      const timer = setTimeout(() => setShowDownloadFlash(false), 5000);
      return () => clearTimeout(timer);
    }, [downloadReady]);

    return (
      <div ref={ref}>
        <Motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3"
        >
          <StatCard title="Publications pulled" value={articlesLength} />
          <StatCard
            title="Total citations"
            value={totalCitations}
            accent="sun"
          />
          <StatCard title="Latest year" value={latestYear} accent="sky" />
        </Motion.section>

        {scholarName && (
          <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-4 sm:mt-6 rounded-[28px] border border-white/10 bg-white/5 p-4 sm:p-6 text-left shadow-inner-card"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                  Scholar
                </p>
                <h3 className="mt-2 text-2xl sm:text-3xl font-semibold text-white break-words">
                  {scholarName}
                </h3>
                <p className="mt-2 text-sm text-white/70">
                  Snapshot includes {articlesLength} publications and{" "}
                  {totalCitations} citations.
                </p>
              </div>
              {/* Button stays hidden until we have a file ready. */}
              {downloadReady && (
                <button
                  type="button"
                  onClick={onDownload}
                  className={`flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-0 cursor-pointer whitespace-nowrap ${
                    showDownloadFlash ? "download-flash" : ""
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download XLSX</span>
                  <span className="sm:hidden">Download</span>
                </button>
              )}
            </div>
          </Motion.div>
        )}
      </div>
    );
  }
);

StatsPanel.displayName = "StatsPanel";

export default StatsPanel;
