// src/components/StatsPanel.jsx
import { forwardRef, useEffect, useMemo, useState, useRef } from "react";
import { motion as Motion } from "framer-motion";
import { Download, ChevronRight, ChevronLeft } from "lucide-react";
import StatCard, { accentMap } from "./StatCard.jsx";

const numberFormatter = new Intl.NumberFormat("en-US");

const YearlyMetricCard = ({
  title,
  entries,
  activeYear,
  onSelectYear,
  accent = "base",
}) => {
  const styles = accentMap[accent] ?? accentMap.base;
  const scrollContainerRef = useRef(null);
  
  const hasActiveSelection = entries.some((entry) => entry.year === activeYear);
  const displayEntry = hasActiveSelection
    ? entries.find((entry) => entry.year === activeYear)
    : entries[0];
  const displayYear = displayEntry?.year ?? null;

  const handleYearClick = (year) => {
    if (!onSelectYear) return;
    onSelectYear(year === activeYear ? null : year);
  };

  return (
    <Motion.article
      className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-linear-to-br backdrop-blur-xl p-4 sm:p-6 transition-colors duration-500 ease-out ${styles.bg} ${styles.border}`}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{
        boxShadow: "0 0 40px -10px rgba(255,255,255,0.1)",
      }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div
        className={`absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl transition-opacity duration-700 opacity-0 group-hover:opacity-100 ${styles.glow}`}
      />

      <div className="relative z-10 flex flex-col gap-2">
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-white/50 transition-colors duration-300 group-hover:text-white/70">
          {title}
        </p>
        <div className="flex items-baseline gap-3">
          <p className="text-3xl sm:text-4xl font-semibold text-white tabular-nums">
            {displayEntry ? numberFormatter.format(displayEntry.value) : "—"}
          </p>
          {displayEntry && (
            <span className="text-sm sm:text-base text-white/70">
              {displayYear}
            </span>
          )}
        </div>
        <p className="text-xs text-white/60">
          {hasActiveSelection
            ? "Filter active — click again to clear."
            : entries.length
            ? "Click on a year to compare."
            : "No yearly data available yet."}
        </p>
      </div>

      {/* Scrollable Container Wrapper */}
      <div className="relative mt-4 group/scroll">
        {/* Left Scroll Shadow Hint */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-8 bg-gradient-to-r from-black/40 to-transparent opacity-0 transition-opacity duration-300 sm:group-hover/scroll:opacity-100 rounded-l-xl" />
        
        {/* Right Scroll Shadow Hint */}
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-12 bg-gradient-to-l from-black/40 to-transparent rounded-r-xl" />

        <div 
          ref={scrollContainerRef}
          className="relative z-10 flex gap-2 overflow-x-auto pb-2 pr-4 hide-scrollbar mask-linear-fade"
        >
          {entries.map(({ year, value }) => {
            const isActive = year === activeYear;
            return (
              <button
                key={year}
                type="button"
                onClick={() => handleYearClick(year)}
                className={`relative flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  isActive
                    ? "border-white/30 bg-white/15 text-white"
                    : "border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white/80"
                }`}
              >
                <span>{year}</span>
                <span className="mt-2 text-lg font-semibold tracking-normal text-white tabular-nums">
                  {value}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Motion.article>
  );
};

const StatsPanel = forwardRef(
  (
    {
      articlesLength,
      totalCitations,
      yearlyStats = [],
      activeYear = null,
      onSelectYear = () => {},
      scholarName,
      downloadReady,
      onDownload,
    },
    ref
  ) => {
    const [showDownloadFlash, setShowDownloadFlash] = useState(false);

    const publicationEntries = useMemo(
      () =>
        yearlyStats
          .map(({ year, publications }) => ({
            year,
            value: Number(publications) || 0,
          }))
          .filter(({ value }) => Number.isFinite(value) && value > 0),
      [yearlyStats]
    );

    const citationEntries = useMemo(
      () =>
        yearlyStats
          .map(({ year, citations }) => ({
            year,
            value: Number(citations) || 0,
          }))
          .filter(({ value }) => Number.isFinite(value) && value > 0),
      [yearlyStats]
    );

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
        {/* Scholar Info (Top) */}
        {scholarName && (
          <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-4 sm:mb-6 rounded-[28px] border border-white/10 bg-white/5 p-4 sm:p-6 text-left shadow-inner-card"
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

        {/* Stat Cards */}
        <Motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2"
        >
          <StatCard title="Publications pulled" value={articlesLength} />
          <StatCard
            title="Total citations"
            value={totalCitations}
            accent="sun"
          />
        </Motion.section>

        {/* Yearly Metrics */}
        {(publicationEntries.length || citationEntries.length) && (
          <Motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-3 sm:mt-4 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2"
          >
            {publicationEntries.length > 0 && (
              <YearlyMetricCard
                title="Publications per year"
                entries={publicationEntries}
                activeYear={activeYear}
                onSelectYear={onSelectYear}
                accent="sky"
              />
            )}
            {citationEntries.length > 0 && (
              <YearlyMetricCard
                title="Citations per year"
                entries={citationEntries}
                activeYear={activeYear}
                onSelectYear={onSelectYear}
              />
            )}
          </Motion.section>
        )}
      </div>
    );
  }
);

StatsPanel.displayName = "StatsPanel";

export default StatsPanel;
