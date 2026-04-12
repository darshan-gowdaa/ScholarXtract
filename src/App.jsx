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
import { Helmet } from "react-helmet-async";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  HeroSkeleton,
  InterfaceSkeleton,
  BulkSkeleton,
  LoadingSkeleton,
} from "./components/skeletons/Skeletons.jsx";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

// ── Cache toast className functions at module level to avoid re-creation each render ──
const toastClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast`;
const toastBodyClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast-body`;
const toastProgressClassName = ({ defaultClassName } = {}) =>
  `${defaultClassName ?? ""} ios-toast-progress`;

const Hero = lazy(() => import("./components/organisms/Hero.jsx"));
const ResultTable = lazy(() => import("./components/organisms/ResultTable.jsx"));
const LoadingPanel = lazy(() => import("./components/molecules/LoadingPanel.jsx"));
const ScholarForm = lazy(() => import("./components/molecules/ScholarForm.jsx"));
const StatsPanel = lazy(() => import("./components/organisms/StatsPanel.jsx"));
const BulkModePage = lazy(() => import("./components/organisms/BulkModePage.jsx"));

import {
  EXAMPLE_URL,
  QUOTES,
  SCRAPE_MODES,
  baseToastConfig,
} from "./constants/appConstants.js";
import useScholarScraper from "./hooks/useScholarScraper.js";
import useBulkScholarQueue from "./hooks/useBulkScholarQueue.js";
import useQuoteTicker from "./hooks/useQuoteTicker.js";

const viewSlideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -28 : 28,
  }),
};

function App() {
  const statsPanelRef = useRef(null);
  const [activeYearFilter, setActiveYearFilter] = useState(null);
  const [activeView, setActiveView] = useState("single"); // "single" | "bulk"
  const [viewDirection, setViewDirection] = useState(1);
  const [heroReady, setHeroReady] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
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
  
  const quoteIndex = useQuoteTicker(isLoading, QUOTES.length, 4000);

  const bulkQueue = useBulkScholarQueue("fast");
  const handleSingleScrape = useCallback(
    (event) => {
      setActiveYearFilter(null);
      handleScrape(event);
    },
    [handleScrape]
  );
  const handleChangeView = (nextView) => {
    // Map views to an index so we can infer direction (left/right)
    const order = ["single", "bulk"];
    const currentIndex = order.indexOf(activeView);
    const nextIndex = order.indexOf(nextView);
    if (nextIndex !== -1 && currentIndex !== -1) {
      setViewDirection(nextIndex > currentIndex ? 1 : -1);
    }
    setActiveView(nextView);
  };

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
    <div className="min-h-screen bg-ink bg-hero-gradient text-white" id="app-root">
      <Helmet>
        <title>DG | ScholarXtract - Advanced Academic Profiling</title>
        <meta name="description" content="Extract titles, authors, and citations automatically from Google Scholar profiles." />
        <meta property="og:title" content="DG | ScholarXtract" />
        <meta property="og:description" content="Automate Google Scholar Profile extraction directly into massive Excel sheets." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="DG | ScholarXtract" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "ScholarXtract",
              "description": "Extract titles, authors, and citations automatically from Google Scholar profiles.",
              "applicationCategory": "EducationalApplication",
              "operatingSystem": "All"
            }
          `}
        </script>
      </Helmet>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:gap-8 px-3 sm:px-4 pb-12 sm:pb-16 pt-6 sm:pt-10 md:pt-12">
        {/* min-height prevents CLS while Hero lazy-loads */}
        <header style={{ minHeight: "220px" }}>
          <Suspense fallback={<HeroSkeleton />}>
            <Hero
              activeView={activeView}
              onChangeView={handleChangeView}
              onReady={() => setHeroReady(true)}
            />
          </Suspense>
        </header>

        <AnimatePresence mode="wait">
          {heroReady && (
            <Motion.section
              key={activeView}
              custom={viewDirection}
              variants={viewSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="mt-1"
            >
              {activeView === "single" ? (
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
              ) : (
                <Suspense fallback={<BulkSkeleton />}>
                  <BulkModePage
                    onBack={() => setActiveView("single")}
                    bulkQueue={bulkQueue}
                    isImportDialogOpen={isImportDialogOpen}
                    onOpenImportDialog={() => setIsImportDialogOpen(true)}
                    onCloseImportDialog={() => setIsImportDialogOpen(false)}
                  />
                </Suspense>
              )}
            </Motion.section>
          )}
        </AnimatePresence>
      </main>

      {isLoading && (
        <Suspense fallback={<LoadingSkeleton />}>
          <LoadingPanel
            quote={QUOTES[quoteIndex]}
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
        hideProgressBar={baseToastConfig.hideProgressBar}
        toastClassName={toastClassName}
        bodyClassName={toastBodyClassName}
        progressClassName={toastProgressClassName}
      />
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
