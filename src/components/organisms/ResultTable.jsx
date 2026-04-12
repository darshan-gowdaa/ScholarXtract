// src/components/ResultTable.jsx
import { useState, useEffect, useRef, useMemo, memo } from "react";
import { motion as Motion } from "framer-motion";
import {
  ExternalLink,
  ChevronsUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Download,
  X,
  SearchX,
} from "lucide-react";
import * as XLSX from "xlsx";

const normalizeScholarLink = (rawLink) => {
  if (!rawLink) return "";
  let cleaned = rawLink
    .trim()
    .replace(/https\/\/+/gi, "https://")
    .replace(/http\/\/+/gi, "http://");

  const duplicatePattern = /(https?:\/\/scholar\.google\.com)(https?:\/\/)/i;
  while (duplicatePattern.test(cleaned)) {
    cleaned = cleaned.replace(duplicatePattern, (_, __, second) => second);
  }

  if (cleaned.startsWith("//")) return `https:${cleaned}`;
  if (cleaned.startsWith("scholar.google.com")) return `https://${cleaned}`;
  if (cleaned.startsWith("/")) return `https://scholar.google.com${cleaned}`;
  return cleaned;
};

// Memoized card for mobile view — avoids re-renders when siblings update
const ArticleCard = memo(({ article }) => (
  <article className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-inner-card transition-colors duration-200 hover:bg-white/8 hover:border-white/15">
    <div className="flex items-start justify-between gap-4">
      <p className="text-sm font-medium leading-tight text-white">{article.title}</p>
      <span className="shrink-0 text-xs font-medium text-white/70 font-mono">{article.year || "—"}</span>
    </div>
    {article.authors && (
      <p className="mt-1 text-xs text-white/55 leading-relaxed">{article.authors}</p>
    )}
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white">
      <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-white/75 font-mono">
        Cited {article.citedBy ?? "—"}
      </span>
      <div className="flex flex-wrap gap-2">
        {article.articleLink && (
          <a
            href={normalizeScholarLink(article.articleLink)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open article: ${article.title}`}
            className="inline-flex items-center gap-1 text-accent-sky hover:text-white transition-colors cursor-pointer"
          >
            Article
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
        {article.citedByLink && (
          <a
            href={normalizeScholarLink(article.citedByLink)}
            target="_blank"
            rel="noreferrer"
            aria-label={`View citations for: ${article.title}`}
            className="inline-flex items-center gap-1 text-accent-rose hover:text-white transition-colors cursor-pointer"
          >
            Citations
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  </article>
));
ArticleCard.displayName = "ArticleCard";

// Memoized table row — avoids re-renders of unchanged rows during pagination
const ArticleRow = memo(({ article }) => (
  <tr className="border-b border-white/5 last:border-b-0 hover:bg-white/[0.04] transition-colors duration-150">
    <td className="px-4 py-3 text-white">
      <div className="line-clamp-2 leading-relaxed">{article.title}</div>
    </td>
    <td className="px-4 py-3 text-white/65">
      <div className="line-clamp-2">{article.authors}</div>
    </td>
    <td className="px-4 py-3 text-center text-white font-medium font-mono">{article.citedBy}</td>
    <td className="px-4 py-3 text-center text-white/80 font-mono">{article.year || "—"}</td>
    <td className="px-4 py-3">
      <div className="flex flex-row gap-3">
        {article.articleLink && (
          <a
            href={normalizeScholarLink(article.articleLink)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open article: ${article.title}`}
            className="inline-flex items-center gap-1 text-xs text-accent-sky hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Article
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
        {article.citedByLink && (
          <a
            href={normalizeScholarLink(article.citedByLink)}
            target="_blank"
            rel="noreferrer"
            aria-label={`View citations for: ${article.title}`}
            className="inline-flex items-center gap-1 text-xs text-accent-rose hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Citations
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </td>
  </tr>
));
ArticleRow.displayName = "ArticleRow";

const SORTABLE_FIELDS = {
  title:   { label: "Title",   selector: (a) => (a.title   || "").toLowerCase(), isNumeric: false },
  authors: { label: "Authors", selector: (a) => (a.authors || "").toLowerCase(), isNumeric: false },
  citedBy: { label: "Cited",   selector: (a) => Number(a.citedBy) || 0,          isNumeric: true  },
  year:    { label: "Year",    selector: (a) => Number(a.year)    || 0,          isNumeric: true  },
};

const ITEMS_PER_LOAD = 50;

const ResultTable = ({
  articles,
  totalCount = 0,
  activeYear,
  onClearYearFilter,
  profileLabel = "",
}) => {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD);
  const [sortConfig, setSortConfig] = useState({ key: "year", direction: "desc" });
  const [searchQuery, setSearchQuery] = useState("");
  const scrollContainerRef = useRef(null);

  // Reset visible items when the dataset or active year changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisibleCount(ITEMS_PER_LOAD);
  }, [articles.length, activeYear]);

  const sortedArticles = useMemo(() => {
    const { key, direction } = sortConfig;
    const field = SORTABLE_FIELDS[key];
    if (!field) return articles;

    const query = searchQuery.toLowerCase();
    const filtered = articles.filter(
      (a) =>
        !searchQuery ||
        [a.title, a.authors, a.year, a.citedBy].some((v) =>
          (v || "").toString().toLowerCase().includes(query)
        )
    );

    return [...filtered].sort((a, b) => {
      const [aVal, bVal] = [field.selector(a), field.selector(b)];
      const result = field.isNumeric ? aVal - bVal : aVal.localeCompare(bVal);
      return direction === "asc" ? result : -result;
    });
  }, [articles, sortConfig, searchQuery]);

  const visibleArticles = useMemo(
    () => sortedArticles.slice(0, visibleCount),
    [sortedArticles, visibleCount]
  );
  const hiddenCount = Math.max(totalCount - sortedArticles.length, 0);

  const handleSort = (key) =>
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));

  const handleExportCSV = () => {
    const headers = ["Title", "Authors", "Year", "Cited By", "Article Link", "Cited By Link"];
    const rows = sortedArticles.map((a) => [
      a.title || "",
      a.authors || "",
      a.year || "",
      a.citedBy || "",
      a.articleLink || "",
      a.citedByLink || "",
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Publications");
    const filename = `Bulk_Fetch_${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, -5)}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key)
      return (
        <ChevronsUpDown
          className="h-4 w-4 text-white/40 opacity-0 group-hover:opacity-80 transition-opacity"
          aria-hidden="true"
        />
      );
    return sortConfig.direction === "asc" ? (
      <ArrowUp className="h-4 w-4 text-white/80" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-4 w-4 text-white/80" aria-hidden="true" />
    );
  };

  // Infinite-scroll handler — passive listener for paint efficiency
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (
        scrollHeight - scrollTop - clientHeight < 120 &&
        visibleCount < sortedArticles.length
      ) {
        setVisibleCount((prev) => Math.min(prev + ITEMS_PER_LOAD, sortedArticles.length));
      }
    };
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [visibleCount, sortedArticles.length]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (!articles.length) {
    return (
      <div
        role="status"
        aria-label="No publications loaded"
        className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/55"
      >
        {activeYear
          ? `No publications recorded for ${activeYear}.`
          : "Upload a profile to see structured publications here."}
        {activeYear && onClearYearFilter && (
          <button
            type="button"
            onClick={onClearYearFilter}
            aria-label="Clear year filter"
            className="mt-4 inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:border-white/40 hover:bg-white/5 transition-all duration-200"
          >
            Clear year filter
          </button>
        )}
      </div>
    );
  }

  // ── Full table ─────────────────────────────────────────────────────────────
  return (
    <Motion.section
      aria-label="Publications table"
      className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card backdrop-blur-xl panel-contain"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 35 }}
    >
      <div className="flex flex-col gap-4 sm:gap-6">
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/55">
              {profileLabel?.trim() || "Scholar profile"}
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Articles published
            </h2>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1 text-[11px] sm:text-xs text-white/55">
            {(activeYear || searchQuery) && (
              <p className="text-white/45" aria-live="polite">
                {activeYear && `Filtered by year ${activeYear}`}
                {activeYear && searchQuery && " · "}
                {searchQuery && `Search: "${searchQuery}"`}
              </p>
            )}
            {activeYear && onClearYearFilter && (
              <button
                type="button"
                onClick={onClearYearFilter}
                aria-label="Reset year filter"
                className="mt-1 inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white hover:border-white/40 hover:bg-white/5 transition-all duration-200"
              >
                Reset year filter
              </button>
            )}
            {hiddenCount > 0 && (
              <p className="text-[11px] text-white/35" aria-live="polite">
                {hiddenCount} additional publication{hiddenCount === 1 ? "" : "s"} hidden by filters.
              </p>
            )}
          </div>
        </div>

        {/* Search + Export toolbar */}
        <Motion.div
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 30, delay: 0.08 }}
        >
          <div className="relative flex-1 sm:min-w-[250px]">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              id="article-search"
              placeholder="Search by title or authors…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search articles by title or authors"
              className="w-full rounded-lg border border-white/20 bg-white/5 py-2 pl-10 pr-10 text-sm text-white placeholder-white/35 transition-all duration-200 focus:border-white/40 focus:bg-white/8 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                title="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 transition-colors"
              >
                <X className="h-4 w-4 text-white/55 hover:text-white" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Motion.button
              type="button"
              onClick={handleExportCSV}
              whileHover={{ y: -1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              aria-label="Export articles as Excel file"
              title="Export as Excel"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-white/75 transition-all duration-200 hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export</span>
            </Motion.button>
          </div>
        </Motion.div>
      </div>

      {/* Single unified scroll container — fixes duplicate max-h issue */}
      <div
        ref={scrollContainerRef}
        className="mt-4 sm:mt-6 max-h-[540px] overflow-y-auto overflow-x-auto rounded-2xl border border-white/10 hide-scrollbar"
        role="region"
        aria-label="Articles list"
        tabIndex={0}
      >
        {!visibleArticles.length && searchQuery && (
          <div className="flex items-center justify-center h-64 sm:h-72">
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <SearchX className="h-14 w-14 text-white/25" aria-hidden="true" />
              <div>
                <p className="text-lg font-semibold text-white">No matches found</p>
                <p className="text-sm text-white/55 mt-1">Try adjusting your search term</p>
              </div>
            </Motion.div>
          </div>
        )}

        {visibleArticles.length > 0 && (
          <>
            {/* Mobile cards */}
            <div className="p-2 sm:hidden space-y-3" role="list" aria-label="Articles">
              {visibleArticles.map((article) => (
                <div role="listitem" key={article.articleLink || `${article.title}-${article.year}`}>
                  <ArticleCard article={article} />
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block">
              <table
                className="w-full min-w-[900px] table-auto border-collapse text-left text-sm"
                aria-label="Publications"
                aria-rowcount={sortedArticles.length}
              >
                <thead className="sticky top-0 z-10 bg-ink/80 text-white/65 backdrop-blur-xl border-b border-white/10">
                  <tr>
                    {Object.entries(SORTABLE_FIELDS).map(([key, { label }]) => {
                      const isSorted = sortConfig.key === key;
                      const ariaSort = isSorted
                        ? sortConfig.direction === "asc" ? "ascending" : "descending"
                        : "none";
                      return (
                        <th
                          key={key}
                          aria-sort={ariaSort}
                          scope="col"
                          className={`px-4 py-3 font-medium ${
                            key === "title"   ? "w-[40%]" :
                            key === "authors" ? "w-[25%]" :
                            "w-[10%] text-center"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSort(key)}
                            aria-label={`Sort by ${label}${isSorted ? `, currently ${ariaSort}` : ""}`}
                            className={`group inline-flex items-center gap-${
                              key === "citedBy" || key === "year" ? "1 justify-center" : "2 text-left"
                            } text-white/75 hover:text-white transition-colors duration-150`}
                          >
                            {label}
                            {renderSortIndicator(key)}
                          </button>
                        </th>
                      );
                    })}
                    <th scope="col" className="px-4 py-3 font-medium w-[15%]">Links</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleArticles.map((article) => (
                    <ArticleRow
                      key={article.articleLink || `${article.title}-${article.year}`}
                      article={article}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Motion.section>
  );
};

export default ResultTable;