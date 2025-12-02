// src/components/BulkModePage/hooks/useAutoScroll.js
import { useEffect } from "react";

export const useAutoScroll = (summaryRef, batchResults, isBatchRunning) => {
  useEffect(() => {
    if (batchResults.length && !isBatchRunning && summaryRef.current) {
      summaryRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [batchResults.length, isBatchRunning, summaryRef]);
};
