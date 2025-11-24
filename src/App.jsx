import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Hero from "./components/Hero.jsx";
import ResultTable from "./components/ResultTable.jsx";
import LoadingPanel from "./components/LoadingPanel.jsx";
import ScholarForm from "./components/ScholarForm.jsx";
import StatsPanel from "./components/StatsPanel.jsx";
import {
  EXAMPLE_URL,
  QUOTES,
  baseToastConfig,
} from "./constants/appConstants.js";
import useQuoteTicker from "./hooks/useQuoteTicker.js";
import useScholarScraper from "./hooks/useScholarScraper.js";

function App() {
  const {
    state: {
      profileUrl,
      maxPages,
      delaySeconds,
      articles,
      isLoading,
      progressLogs,
      downloadReady,
      scholarName,
      totalCitations,
      latestYear,
      hasUrlInput,
      hasArticles,
    },
    setters: { setProfileUrl, setMaxPages, setDelaySeconds },
    actions: { handleScrape, handleDownload },
  } = useScholarScraper();

  const quoteIndex = useQuoteTicker(isLoading, QUOTES.length);
  const openScholarSearch = () => {
    window.open("https://scholar.google.com", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-ink bg-hero-gradient text-white">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pb-16 pt-12 sm:pt-16">
        <Hero />

        <ScholarForm
          profileUrl={profileUrl}
          maxPages={maxPages}
          delaySeconds={delaySeconds}
          isLoading={isLoading}
          downloadReady={downloadReady}
          hasArticles={hasArticles}
          hasUrlInput={hasUrlInput}
          exampleUrl={EXAMPLE_URL}
          onSubmit={handleScrape}
          onDownload={handleDownload}
          onSetProfileUrl={setProfileUrl}
          onSetMaxPages={setMaxPages}
          onSetDelaySeconds={setDelaySeconds}
          openScholarSearch={openScholarSearch}
        />

        <StatsPanel
          articlesLength={articles.length}
          totalCitations={totalCitations}
          latestYear={latestYear}
          scholarName={scholarName}
        />

        <ResultTable articles={articles} />
      </main>

      {isLoading && (
        <LoadingPanel quote={QUOTES[quoteIndex]} progressLogs={progressLogs} />
      )}

      <ToastContainer
        position={baseToastConfig.position}
        autoClose={baseToastConfig.autoClose}
        newestOnTop
        closeOnClick
        pauseOnHover={false}
        pauseOnFocusLoss={false}
        draggable={false}
        toastClassName={() => "ios-toast"}
        bodyClassName={() => "ios-toast-body"}
        progressClassName={() => "ios-toast-progress"}
      />
    </div>
  );
}

export default App;
