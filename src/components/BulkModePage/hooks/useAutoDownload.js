// src/components/BulkModePage/hooks/useAutoDownload.js
import { useEffect } from "react";

export const useAutoDownload = (
  batchDownloadReady, 
  hasAutoDownloadedBatch, 
  batchResults, 
  handleBatchDownload
) => {
  useEffect(() => {
    if (batchDownloadReady && !hasAutoDownloadedBatch && batchResults.length) {
      handleBatchDownload();
    }
  }, [batchDownloadReady, batchResults, handleBatchDownload, hasAutoDownloadedBatch]);
};