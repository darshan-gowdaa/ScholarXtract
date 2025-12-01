// src/App.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Hero from "./components/Hero.jsx";
import ResultTable from "./components/ResultTable.jsx";
import LoadingPanel from "./components/LoadingPanel.jsx";
import ScholarForm from "./components/ScholarForm.jsx";
import StatsPanel from "./components/StatsPanel.jsx";
import BulkModePage from "./components/BulkModePage.jsx";
import {
  EXAMPLE_URL,
  QUOTES,
  SCRAPE_MODES,
  baseToastConfig,
} from "./constants/appConstants.js";
import useQuoteTicker from "./hooks/useQuoteTicker.js";
import useScholarScraper from "./hooks/useScholarScraper.js";

function App() {
  const statsPanelRef = useRef(null);
  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeView, setActiveView] = useState("single"); // "single" | "bulk"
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
  } = useScholarScraper();

  const quoteIndex = useQuoteTicker(isLoading, QUOTES.length);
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

  // Auto scroll stats into view once download is ready so users see totals.
  useEffect(() => {
    if (downloadReady && statsPanelRef.current) {
      setTimeout(() => {
        statsPanelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [downloadReady]);

  return (
    <div className="min-h-screen bg-ink bg-hero-gradient text-white">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:gap-8 px-3 sm:px-4 pb-12 sm:pb-16 pt-6 sm:pt-10 md:pt-12">
        <Hero onOpenBulkMode={() => setActiveView("bulk")} />

        {activeView === "single" ? (
          <>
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

            {/* StatsPanel positioned immediately after ScholarForm */}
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
              />
            )}

            <ResultTable
              articles={filteredArticles}
              totalCount={articles.length}
              activeYear={activeYearFilter}
              onClearYearFilter={() => setActiveYearFilter(null)}
            />
          </>
        ) : (
          <BulkModePage onBack={() => setActiveView("single")} />
        )}
      </main>

      {isLoading && (
        <LoadingPanel quote={QUOTES[quoteIndex]} progressLogs={progressLogs} />
      )}

      <ToastContainer
        position={baseToastConfig.position}
        autoClose={baseToastConfig.autoClose}
        transition={Slide}
        newestOnTop
        closeOnClick
        pauseOnHover={false}
        pauseOnFocusLoss={false}
        draggable={false}
        toastClassName={({ defaultClassName }) =>
          `${defaultClassName} ios-toast`
        }
        bodyClassName={({ defaultClassName }) =>
          `${defaultClassName} ios-toast-body`
        }
        progressClassName={({ defaultClassName }) =>
          `${defaultClassName} ios-toast-progress`
        }
      />
    </div>
  );
}

export default App;
