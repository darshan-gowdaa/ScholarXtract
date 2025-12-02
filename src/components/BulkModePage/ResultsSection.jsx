//src/components/BulkModePage/ResultsSection.jsx
import { forwardRef, useMemo } from "react";
import { SummaryHeader } from "./SummaryHeader";
import { ProfileSelector } from "./ProfileSelector";

export const ResultsSection = forwardRef(({ 
  profiles,
  activeProfileId,
  onSelectProfile,
  articlesForView,
  profileNameForView,
  statsForView,
  activeYearFilter,
  onSelectYear,
  onClearYearFilter,
  onDownload,
  downloadReady,
  StatsPanel,
  ResultTable
}, ref) => {
  const filteredArticles = useMemo(
    () => activeYearFilter 
      ? articlesForView.filter(a => Number(a.year) === Number(activeYearFilter)) 
      : articlesForView,
    [articlesForView, activeYearFilter]
  );

  return (
    <section ref={ref} className="space-y-4 sm:space-y-5">
      <SummaryHeader
        profileCount={profiles.length}
        onDownload={onDownload}
        downloadReady={downloadReady}
      >
        <ProfileSelector
          profiles={profiles}
          activeProfileId={activeProfileId}
          onSelectProfile={onSelectProfile}
        />
      </SummaryHeader>

      <StatsPanel
        articlesLength={articlesForView.length}
        totalCitations={statsForView.totalCitations}
        yearlyStats={statsForView.yearlyStats}
        activeYear={activeYearFilter}
        onSelectYear={onSelectYear}
        scholarName={null}
        downloadReady={false}
        onDownload={onDownload}
      />

      <ResultTable
        articles={filteredArticles}
        totalCount={articlesForView.length}
        activeYear={activeYearFilter}
        profileLabel={profileNameForView || "Scholar profile"}
        onClearYearFilter={onClearYearFilter}
      />
    </section>
  );
});

ResultsSection.displayName = "ResultsSection";
