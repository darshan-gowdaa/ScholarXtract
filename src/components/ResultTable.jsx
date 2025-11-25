// src/components/ResultTable.jsx
import { useState, useEffect, useRef, useMemo } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ExternalLink } from "lucide-react";

// Google sometimes returns funky partial links, so normalize once upfront.
const normalizeScholarLink = (rawLink) => {
  if (!rawLink) return "";
  let cleaned = rawLink.trim();

  cleaned = cleaned
    .replace(/https\/\/+/gi, "https://")
    .replace(/http\/\/+/gi, "http://");

  const duplicatePattern = /(https?:\/\/scholar\.google\.com)(https?:\/\/)/i;
  while (duplicatePattern.test(cleaned)) {
    cleaned = cleaned.replace(duplicatePattern, (_, __, second) => second);
  }

  if (cleaned.startsWith("//")) {
    cleaned = `https:${cleaned}`;
  } else if (cleaned.startsWith("scholar.google.com")) {
    cleaned = `https://${cleaned}`;
  } else if (cleaned.startsWith("/")) {
    cleaned = `https://scholar.google.com${cleaned}`;
  }

  return cleaned;
};

const ResultTable = ({ articles }) => {
  const [visibleCount, setVisibleCount] = useState(50);
  const scrollContainerRef = useRef(null);
  const ITEMS_PER_LOAD = 50;

  // Reset pagination anytime a new scholar is loaded.
  useEffect(() => {
    setVisibleCount(50);
  }, [articles.length]);

  const visibleArticles = useMemo(
    () => articles.slice(0, visibleCount),
    [articles, visibleCount]
  );

  // Simple virtual scroll: load more rows as the user nears the bottom.
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (
        scrollHeight - scrollTop - clientHeight < 100 &&
        visibleCount < articles.length
      ) {
        setVisibleCount((prev) =>
          Math.min(prev + ITEMS_PER_LOAD, articles.length)
        );
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [visibleCount, articles.length]);

  if (!articles.length) {
    return (
      <div className="rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/60">
        Upload a profile to see structured publications here.
      </div>
    );
  }

  return (
    <Motion.section
      className="rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card backdrop-blur-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">
            Preview
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-white">
            Live publications board
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-white/60">
          Showing {visibleCount} of {articles.length} row
          {articles.length === 1 ? "" : "s"}
        </p>
      </div>
      <div
        ref={scrollContainerRef}
        className="mt-4 sm:mt-6 max-h-[520px] overflow-y-auto sm:overflow-y-auto sm:overflow-x-auto rounded-2xl border border-white/10"
      >
        <div className="p-2 sm:p-0 sm:hidden space-y-3">
          <AnimatePresence initial={false}>
            {visibleArticles.map((article) => (
              <Motion.div
                key={article.articleLink || `${article.title}-${article.year}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-inner-card"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-medium leading-tight text-white">
                    {article.title}
                  </p>
                  <span className="text-xs font-medium text-white/70">
                    {article.year || "—"}
                  </span>
                </div>
                {article.authors && (
                  <p className="mt-1 text-xs text-white/60">
                    {article.authors}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white">
                  <span className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-white/80">
                    Cited {article.citedBy ?? "—"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {article.articleLink && (
                      <a
                        href={normalizeScholarLink(article.articleLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-accent-sky hover:text-white transition-colors cursor-pointer"
                      >
                        Article
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {article.citedByLink && (
                      <a
                        href={normalizeScholarLink(article.citedByLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-accent-rose hover:text-white transition-colors cursor-pointer"
                      >
                        Citations
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </Motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="hidden sm:block max-h-[520px] overflow-y-auto overflow-x-auto">
          <table className="w-full min-w-[900px] table-auto border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-white/30 text-white/70 backdrop-blur-xl">
              <tr>
                <th className="px-4 py-3 font-medium w-[40%]">Title</th>
                <th className="px-4 py-3 font-medium w-[25%]">Authors</th>
                <th className="px-4 py-3 font-medium text-center w-[10%]">
                  Cited
                </th>
                <th className="px-4 py-3 font-medium text-center w-[10%]">
                  Year
                </th>
                <th className="px-4 py-3 font-medium w-[15%]">Links</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {visibleArticles.map((article) => (
                  <Motion.tr
                    key={
                      article.articleLink || `${article.title}-${article.year}`
                    }
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="border-b border-white/5 last:border-b-0 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-4 py-3 text-white">
                      <div className="line-clamp-2 leading-relaxed">
                        {article.title}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/70">
                      <div className="line-clamp-2">{article.authors}</div>
                    </td>
                    <td className="px-4 py-3 text-center text-white font-medium">
                      {article.citedBy}
                    </td>
                    <td className="px-4 py-3 text-center text-white/80">
                      {article.year || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-row gap-3">
                        {article.articleLink && (
                          <a
                            href={normalizeScholarLink(article.articleLink)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-accent-sky hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Article
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {article.citedByLink && (
                          <a
                            href={normalizeScholarLink(article.citedByLink)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-accent-rose hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Citations
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>
                  </Motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </Motion.section>
  );
};

export default ResultTable;
