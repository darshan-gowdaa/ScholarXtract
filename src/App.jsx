// src/App.jsx
import {
  lazy,
  Suspense,
  useState,
} from "react";
import AppSEO from "./components/atoms/AppSEO.jsx";
import AppToasts from "./components/atoms/AppToasts.jsx";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { HeroSkeleton, BulkSkeleton } from "./components/skeletons/Skeletons.jsx";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

const Hero = lazy(() => import("./components/organisms/Hero.jsx"));
const BulkModePage = lazy(() => import("./components/organisms/BulkModePage.jsx"));
const SingleModePage = lazy(() => import("./components/organisms/SingleModePage.jsx"));


import useScholarScraper from "./hooks/useScholarScraper.js";
import useBulkScholarQueue from "./hooks/useBulkScholarQueue.js";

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
  const [activeView, setActiveView] = useState("single"); // "single" | "bulk"
  const [viewDirection, setViewDirection] = useState(1);
  const [heroReady, setHeroReady] = useState(false);
  
  const scholarScraper = useScholarScraper();
  const bulkQueue = useBulkScholarQueue("fast");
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

  return (
    <div className="min-h-screen bg-ink bg-hero-gradient text-white" id="app-root">
      <AppSEO />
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
                <SingleModePage scholarScraper={scholarScraper} />
              ) : (
                <Suspense fallback={<BulkSkeleton />}>
                  <BulkModePage
                    onBack={() => setActiveView("single")}
                    bulkQueue={bulkQueue}
                  />
                </Suspense>
              )}
            </Motion.section>
          )}
        </AnimatePresence>
      </main>

      <AppToasts />
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
