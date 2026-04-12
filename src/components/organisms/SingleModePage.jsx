import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion as Motion } from "framer-motion";
import { InterfaceSkeleton, LoadingSkeleton } from "../skeletons/Skeletons.jsx";
import { EXAMPLE_URL, QUOTES } from "../../constants/appConstants.js";
import useQuoteTicker from "../../hooks/useQuoteTicker.js";

const ScholarForm = lazy(() => import("../molecules/ScholarForm.jsx"));
const StatsPanel = lazy(() => import("./StatsPanel.jsx"));
const ResultTable = lazy(() => import("./ResultTable.jsx"));
const LoadingPanel = lazy(() => import("../molecules/LoadingPanel.jsx"));

const SingleModePage = ({
  scholarScraper,
}) => {
  const statsPanelRef = useRef(null);
  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [pulseSummary, setPulseSummary] = useState(false);

  const {
    state: {
      profileUrl,
      articles,
      isLoading,
      progressLogs,
      downloadReady,
      scholarName,
      totalCitations,
      yearlyStats,
      hasUrlInput,
      scrapeMode,
    },
    setters: { setProfileUrl, setScrapeMode },
    actions: { handleScrape, handleDownload },
  } = scholarScraper;

  const quoteIndex = useQuoteTicker(isLoading, QUOTES.length, 4000);

  const handleSingleScrape = useCallback(
    (event) => {
      setActiveYearFilter(null);
      handleScrape(event);
    },
    [handleScrape]
  );

  const openScholarSearch = () => {
    window.open("https://scholar.google.com", "_blank", "noopener,noreferrer");
  };

  const filteredArticles = useMemo(() => {
    if (!activeYearFilter) return articles;
    return articles.filter(
      (article) => Number(article.year) === Number(activeYearFilter)
    );
  }, [articles, activeYearFilter]);

  // Auto scroll to stats when download is completed
  useEffect(() => {
    if (downloadReady && statsPanelRef.current) {
      setTimeout(() => {
        statsPanelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        setPulseSummary(true);
        setTimeout(() => setPulseSummary(false), 2000);
      }, 200);
    }
  }, [downloadReady]);

  return (
    <>
      <Suspense fallback={<InterfaceSkeleton />}>
        <ScholarForm
          profileUrl={profileUrl}
          scrapeMode={scrapeMode}
          isLoading={isLoading}
          downloadReady={downloadReady}
          hasUrlInput={hasUrlInput}
          exampleUrl={EXAMPLE_URL}
          onSubmit={handleSingleScrape}
          onDownload={handleDownload}
          onSetProfileUrl={setProfileUrl}
          onSetScrapeMode={setScrapeMode}
          openScholarSearch={openScholarSearch}
        />

        {downloadReady && (
          <StatsPanel
            ref={statsPanelRef}
            articlesLength={articles.length}
            totalCitations={totalCitations}
            yearlyStats={yearlyStats}
            activeYear={activeYearFilter}
            onSelectYear={setActiveYearFilter}
            scholarName={scholarName}
            downloadReady={downloadReady}
            onDownload={handleDownload}
            pulse={pulseSummary}
          />
        )}

        <ResultTable
          articles={filteredArticles}
          totalCount={articles.length}
          activeYear={activeYearFilter}
          profileLabel={scholarName || "Scholar profile"}
          onClearYearFilter={() => setActiveYearFilter(null)}
          onExport={handleDownload}
        />
      </Suspense>

      {isLoading && (
        <Suspense fallback={<LoadingSkeleton />}>
          <LoadingPanel
            quote={QUOTES[quoteIndex]}
            progressLogs={progressLogs}
          />
        </Suspense>
      )}
    </>
  );
};

export default SingleModePage;
