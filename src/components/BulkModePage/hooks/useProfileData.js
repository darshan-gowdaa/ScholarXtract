// src/components/BulkModePage/hooks/useProfileData.js
import { useMemo } from "react";

const computeMetrics = (articles) => {
  const totalCitations = articles.reduce((sum, a) => sum + Number(a.citedBy || 0), 0);
  const buckets = new Map();
  
  articles.forEach((article) => {
    const year = Number(article.year);
    if (!Number.isFinite(year)) return;
    const existing = buckets.get(year) ?? { publications: 0, citations: 0 };
    existing.publications += 1;
    existing.citations += Number(article.citedBy || 0);
    buckets.set(year, existing);
  });

  return {
    totalCitations,
    yearlyStats: Array.from(buckets.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, stats]) => ({ year, ...stats }))
  };
};

export const useProfileData = (batchResults, activeProfileId) => {
  const profiles = useMemo(
    () =>
      batchResults.map((result, i) => ({
        id: result.jobId || `profile-${i}`,
        label: result.profileName || `Profile ${i + 1}`,
        url: result.url,
        totalRecords: result.articles.length,
        totalCitations: result.articles.reduce((sum, a) => sum + Number(a.citedBy || 0), 0),
      })),
    [batchResults]
  );

  const { articlesForView, profileNameForView, statsForView } = useMemo(() => {
    if (!batchResults.length) {
      return { 
        articlesForView: [], 
        profileNameForView: "", 
        statsForView: { totalCitations: 0, yearlyStats: [] } 
      };
    }

    if (activeProfileId === "all") {
      const merged = batchResults.flatMap(r => r.articles);
      return { 
        articlesForView: merged, 
        profileNameForView: "All profiles (combined)", 
        statsForView: computeMetrics(merged) 
      };
    }

    const target = batchResults.find(r => r.jobId === activeProfileId || r.profileName === activeProfileId);
    if (!target) {
      const merged = batchResults.flatMap(r => r.articles);
      return { 
        articlesForView: merged, 
        profileNameForView: "All profiles (combined)", 
        statsForView: computeMetrics(merged) 
      };
    }

    return { 
      articlesForView: target.articles, 
      profileNameForView: target.profileName || target.url, 
      statsForView: computeMetrics(target.articles) 
    };
  }, [activeProfileId, batchResults]);

  return { profiles, articlesForView, profileNameForView, statsForView };
};