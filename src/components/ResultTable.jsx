// src/components/ResultTable.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ExternalLink, ChevronsUpDown, ArrowUp, ArrowDown, Search, Download, X, SearchX } from "lucide-react";
import * as XLSX from "xlsx";

const normalizeScholarLink = (rawLink) => {
  if (!rawLink) return "";
  let cleaned = rawLink.trim()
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

const SORTABLE_FIELDS = {
  title: { label: "Title", selector: (a) => (a.title || "").toLowerCase(), isNumeric: false },
  authors: { label: "Authors", selector: (a) => (a.authors || "").toLowerCase(), isNumeric: false },
  citedBy: { label: "Cited", selector: (a) => Number(a.citedBy) || 0, isNumeric: true },
  year: { label: "Year", selector: (a) => Number(a.year) || 0, isNumeric: true },
};

const ResultTable = ({
  articles,
  totalCount = 0,
  activeYear,
  onClearYearFilter,
  profileLabel = "",
}) => {
  const [visibleCount, setVisibleCount] = useState(50);
  const [sortConfig, setSortConfig] = useState({ key: "year", direction: "desc" });
  const [searchQuery, setSearchQuery] = useState("");
  const scrollContainerRef = useRef(null);
  const ITEMS_PER_LOAD = 50;

  // Reset visible items when the dataset or active year changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisibleCount(() => ITEMS_PER_LOAD);
  }, [articles.length, activeYear]);

  const sortedArticles = useMemo(() => {
    const { key, direction } = sortConfig;
    const field = SORTABLE_FIELDS[key];
    if (!field) return articles;

    const query = searchQuery.toLowerCase();
    const filtered = articles.filter((a) => !searchQuery || 
      [a.title, a.authors, a.year, a.citedBy].some(v => (v || "").toString().toLowerCase().includes(query))
    );

    return [...filtered].sort((a, b) => {
      const [aVal, bVal] = [field.selector(a), field.selector(b)];
      const result = field.isNumeric ? aVal - bVal : aVal.localeCompare(bVal);
      return direction === "asc" ? result : -result;
    });
  }, [articles, sortConfig, searchQuery]);

  const visibleArticles = useMemo(() => sortedArticles.slice(0, visibleCount), [sortedArticles, visibleCount]);
  const hiddenCount = Math.max(totalCount - sortedArticles.length, 0);

  const handleSort = (key) => setSortConfig((prev) => ({
    key,
    direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
  }));

  const handleExportCSV = () => {
    const headers = ["Title", "Authors", "Year", "Cited By", "Article Link", "Cited By Link"];
    const rows = sortedArticles.map((a) => [a.title || "", a.authors || "", a.year || "", a.citedBy || "", a.articleLink || "", a.citedByLink || ""]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Publications");
    const filename = `Bulk_Fetch_${new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5)}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  const renderSortIndicator = (key) => {
    if (sortConfig.key !== key) return <ChevronsUpDown className="h-4 w-4 text-white/40 opacity-0 group-hover:opacity-80 transition-opacity" />;
    return sortConfig.direction === "asc" ? <ArrowUp className="h-4 w-4 text-white/80" /> : <ArrowDown className="h-4 w-4 text-white/80" />;
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight - scrollTop - clientHeight < 100 && visibleCount < sortedArticles.length) {
        setVisibleCount((prev) => Math.min(prev + ITEMS_PER_LOAD, sortedArticles.length));
      }
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [visibleCount, sortedArticles.length]);

  if (!articles.length) {
    return (
      <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/60">
        {activeYear ? `No publications recorded for ${activeYear}.` : "Upload a profile to see structured publications here."}
        {activeYear && onClearYearFilter && (
          <button type="button" onClick={onClearYearFilter} className="mt-4 inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:border-white/40 transition">
            Clear year filter
          </button>
        )}
      </div>
    );
  }

  const ArticleCard = ({ article }) => (
    <Motion.div key={article.articleLink || `${article.title}-${article.year}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-inner-card">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium leading-tight text-white">{article.title}</p>
        <span className="text-xs font-medium text-white/70">{article.year || "—"}</span>
      </div>
      {article.authors && <p className="mt-1 text-xs text-white/60">{article.authors}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white">
        <span className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-white/80">Cited {article.citedBy ?? "—"}</span>
        <div className="flex flex-wrap gap-2">
          {article.articleLink && <a href={normalizeScholarLink(article.articleLink)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-sky hover:text-white transition-colors cursor-pointer">Article<ExternalLink className="h-3 w-3" /></a>}
          {article.citedByLink && <a href={normalizeScholarLink(article.citedByLink)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-rose hover:text-white transition-colors cursor-pointer">Citations<ExternalLink className="h-3 w-3" /></a>}
        </div>
      </div>
    </Motion.div>
  );

  return (
    <Motion.section className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card backdrop-blur-xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 35 }}>
      <div className="flex flex-col gap-4 sm:gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              {profileLabel?.trim() || "Scholar profile"}
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Articles published
            </h2>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1 text-[11px] sm:text-xs text-white/60">
            {(activeYear || searchQuery) && (
              <p className="text-white/50">
                {activeYear && `Filtered by year ${activeYear}`}
                {activeYear && searchQuery && " · "}
                {searchQuery && `Search: “${searchQuery}”`}
              </p>
            )}
            {activeYear && onClearYearFilter && (
              <button
                type="button"
                onClick={onClearYearFilter}
                className="mt-1 inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white hover:border-white/40 transition"
              >
                Reset year filter
              </button>
            )}
            {hiddenCount > 0 && (
              <p className="text-[11px] text-white/40">
                {hiddenCount} additional publication
                {hiddenCount === 1 ? "" : "s"} hidden by filters.
              </p>
            )}
          </div>
        </div>

        <Motion.div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 350, damping: 30, delay: 0.1 }}>
          <div className="relative flex-1 sm:min-w-[250px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 pointer-events-none" />
            <input type="text" placeholder="Search by title or authors..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-lg border border-white/20 bg-white/5 py-2 pl-10 pr-10 text-sm text-white placeholder-white/40 transition-all duration-200 focus:border-white/40 focus:bg-white/10 focus:outline-none" />
            {searchQuery && (
              <Motion.button type="button" onClick={() => setSearchQuery("")} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} whileHover={{ scale: 1.1 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 transition-colors" title="Clear search">
                <X className="h-4 w-4 text-white/60 hover:text-white" />
              </Motion.button>
            )}
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Motion.button type="button" onClick={handleExportCSV} whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-white/80 transition-all duration-200 hover:border-white/40 hover:bg-white/10" title="Export as Excel">
              <Download className="h-4 w-4" /><span>Export</span>
            </Motion.button>
          </div>
        </Motion.div>
      </div>

      <div ref={scrollContainerRef} className="mt-4 sm:mt-6 max-h-[520px] overflow-y-auto sm:overflow-y-auto sm:overflow-x-auto rounded-2xl border border-white/10">
        {!visibleArticles.length && searchQuery && (
          <div className="flex items-center justify-center h-64 sm:h-80">
            <Motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="flex flex-col items-center gap-4 text-center">
              <SearchX className="h-16 w-16 text-white/30" />
              <div><p className="text-lg font-semibold text-white">No matches found</p><p className="text-sm text-white/60 mt-1">Try adjusting your search term</p></div>
            </Motion.div>
          </div>
        )}

        {visibleArticles.length > 0 && (
          <>
            <div className="p-2 sm:p-0 sm:hidden space-y-3">
              <AnimatePresence initial={false}>{visibleArticles.map((article) => <ArticleCard key={article.articleLink || `${article.title}-${article.year}`} article={article} />)}</AnimatePresence>
            </div>

            <div className="hidden sm:block max-h-[520px] overflow-y-auto overflow-x-auto">
              <table className="w-full min-w-[900px] table-auto border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-white/30 text-white/70 backdrop-blur-xl">
                  <tr>
                    {Object.entries(SORTABLE_FIELDS).map(([key, { label }]) => (
                      <th key={key} className={`px-4 py-3 font-medium ${key === 'title' ? 'w-[40%]' : key === 'authors' ? 'w-[25%]' : key === 'citedBy' || key === 'year' ? 'w-[10%] text-center' : ''}`}>
                        <button type="button" onClick={() => handleSort(key)} className={`group inline-flex items-center gap-${key === 'citedBy' || key === 'year' ? '1 justify-center' : '2 text-left'} text-white/80 hover:text-white transition`}>
                          {label} {renderSortIndicator(key)}
                        </button>
                      </th>
                    ))}
                    <th className="px-4 py-3 font-medium w-[15%]">Links</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {visibleArticles.map((article) => (
                      <Motion.tr key={article.articleLink || `${article.title}-${article.year}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="border-b border-white/5 last:border-b-0 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-white"><div className="line-clamp-2 leading-relaxed">{article.title}</div></td>
                        <td className="px-4 py-3 text-white/70"><div className="line-clamp-2">{article.authors}</div></td>
                        <td className="px-4 py-3 text-center text-white font-medium">{article.citedBy}</td>
                        <td className="px-4 py-3 text-center text-white/80">{article.year || "—"}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-row gap-3">
                            {article.articleLink && <a href={normalizeScholarLink(article.articleLink)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent-sky hover:text-white transition-colors cursor-pointer whitespace-nowrap">Article<ExternalLink className="h-3 w-3" /></a>}
                            {article.citedByLink && <a href={normalizeScholarLink(article.citedByLink)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent-rose hover:text-white transition-colors cursor-pointer whitespace-nowrap">Citations<ExternalLink className="h-3 w-3" /></a>}
                          </div>
                        </td>
                      </Motion.tr>
                    ))}
                  </AnimatePresence>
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