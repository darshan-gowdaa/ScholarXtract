// src/App.jsx
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  HeroSkeleton,
  InterfaceSkeleton,
  BulkSkeleton,
  LoadingSkeleton,
} from "./components/Skeletons.jsx";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const Hero = lazy(() => import("./components/Hero.jsx"));
const ResultTable = lazy(() => import("./components/ResultTable.jsx"));
const LoadingPanel = lazy(() => import("./components/LoadingPanel.jsx"));
const ScholarForm = lazy(() => import("./components/ScholarForm.jsx"));
const StatsPanel = lazy(() => import("./components/StatsPanel.jsx"));

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";


import {
  EXAMPLE_URL,
  QUOTES,
  SCRAPE_MODES,
  baseToastConfig,
} from "./constants/appConstants.js";
import useScholarScraper from "./hooks/useScholarScraper.js";
import useBulkScholarQueue from "./hooks/useBulkScholarQueue.js";

const BulkModePage = lazy(() => import("./components/BulkModePage.jsx"));

function App() {
  const statsPanelRef = useRef(null);
  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeView, setActiveView] = useState("single"); // "single" | "bulk"
  const [heroReady, setHeroReady] = useState(false);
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

  const bulkQueue = useBulkScholarQueue("fast");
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
      }, 100);
    }
  }, [downloadReady]);

  return (
    <div className="min-h-screen bg-ink bg-hero-gradient text-white">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:gap-8 px-3 sm:px-4 pb-12 sm:pb-16 pt-6 sm:pt-10 md:pt-12">
        <Suspense fallback={<HeroSkeleton />}>
          <Hero
            activeView={activeView}
            onChangeView={setActiveView}
            onReady={() => setHeroReady(true)}
          />
        </Suspense>

        {heroReady &&
        activeView === "single" ? (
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
              profileLabel={scholarName || "Scholar profile"}
              onClearYearFilter={() => setActiveYearFilter(null)}
            />
          </Suspense>
        ) : heroReady ? (
          <Suspense fallback={<BulkSkeleton />}>
            <BulkModePage
              onBack={() => setActiveView("single")}
              bulkQueue={bulkQueue}
            />
          </Suspense>
        ) : null}
      </main>

      {isLoading && (
        <Suspense fallback={<LoadingSkeleton />}>
          <LoadingPanel
            quotes={QUOTES}
            progressLogs={progressLogs}
          />
        </Suspense>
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
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
