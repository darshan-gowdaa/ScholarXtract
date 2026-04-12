// src/components/StatsPanel.jsx
import { forwardRef, useEffect, useMemo, useState, useRef } from "react";
import { motion as Motion } from "framer-motion";
import { Download } from "lucide-react";
import StatCard from "../atoms/StatCard.jsx";
import accentMap from "../accentMap.js";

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
      className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-linear-to-br backdrop-blur-xl p-4 sm:p-6 transition-colors duration-400 ease-out panel-contain ${styles.bg} ${styles.border}`}
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ boxShadow: "0 0 36px -8px rgba(255,255,255,0.08)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {/* Ambient glow on hover */}
      <div
        className={`absolute -right-10 -top-10 h-28 w-28 rounded-full blur-3xl transition-opacity duration-600 opacity-0 group-hover:opacity-100 ${styles.glow}`}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-2">
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-white/50 transition-colors duration-300 group-hover:text-white/70">
          {title}
        </p>
        <div className="flex items-baseline gap-3">
          <p className="text-3xl sm:text-4xl font-semibold text-white tabular-nums font-mono" aria-live="polite">
            {displayEntry ? numberFormatter.format(displayEntry.value) : "—"}
          </p>
          {displayEntry && (
            <span className="text-sm sm:text-base text-white/65 font-mono">
              {displayYear}
            </span>
          )}
        </div>
        <p className="text-xs text-white/50" aria-live="polite">
          {hasActiveSelection
            ? "Filter active — click again to clear."
            : entries.length
            ? "Click a year to filter."
            : "No yearly data available yet."}
        </p>
      </div>

      {/* Scrollable year pills */}
      <div className="relative mt-4 group/scroll">
        {/* Left fade hint */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-8 bg-gradient-to-r from-black/35 to-transparent opacity-0 transition-opacity duration-300 sm:group-hover/scroll:opacity-100 rounded-l-xl"
          aria-hidden="true"
        />
        {/* Right fade hint */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-10 bg-gradient-to-l from-black/35 to-transparent rounded-r-xl"
          aria-hidden="true"
        />

        <div
          ref={scrollContainerRef}
          role="group"
          aria-label={`${title} by year`}
          className="relative z-10 flex gap-2 overflow-x-auto pb-2 pr-4 hide-scrollbar"
        >
          {entries.map(({ year, value }) => {
            const isActive = year === activeYear;
            return (
              <button
                key={year}
                type="button"
                onClick={() => handleYearClick(year)}
                aria-pressed={isActive}
                aria-label={`${year}: ${numberFormatter.format(value)}${isActive ? " — active filter" : ""}`}
                className={`relative flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  isActive
                    ? "border-white/35 bg-white/15 text-white shadow-[0_0_12px_rgba(255,255,255,0.08)]"
                    : "border-white/10 bg-white/5 text-white/55 hover:border-white/25 hover:bg-white/10 hover:text-white/85"
                }`}
              >
                <span>{year}</span>
                <span className="mt-2 text-lg font-semibold tracking-normal text-white tabular-nums font-mono">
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

    // Highlight the download button briefly when a new workbook is ready.
    useEffect(() => {
      if (!downloadReady) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setShowDownloadFlash(false);
        return undefined;
      }
      setShowDownloadFlash(true);
      const timer = setTimeout(() => setShowDownloadFlash(false), 5000);
      return () => clearTimeout(timer);
    }, [downloadReady]);

    return (
      <div ref={ref} className="flex flex-col gap-3 sm:gap-4">
        {/* Scholar info header */}
        {scholarName && (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-[28px] border border-white/10 bg-white/5 p-4 sm:p-6 text-left shadow-inner-card panel-contain"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-[0.3em] text-white/55">Scholar</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-semibold text-white break-words">
                  {scholarName}
                </h2>
              </div>
              {downloadReady && (
                <button
                  type="button"
                  onClick={onDownload}
                  aria-label={`Download ${scholarName} publications as Excel file`}
                  className={`flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition-all duration-200 hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(52,211,153,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer whitespace-nowrap ${
                    showDownloadFlash ? "download-flash" : ""
                  }`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Download XLSX</span>
                  <span className="sm:hidden">Download</span>
                </button>
              )}
            </div>
          </Motion.div>
        )}

        {/* Stat cards */}
        <Motion.section
          aria-label="Publication statistics"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2"
        >
          <StatCard title="Publications pulled" value={articlesLength} />
          <StatCard title="Total citations" value={totalCitations} accent="sun" />
        </Motion.section>

        {/* Yearly metric cards */}
        {(publicationEntries.length || citationEntries.length) && (
          <Motion.section
            aria-label="Yearly metrics"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2"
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
