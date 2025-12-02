// src/components/BulkModePage/hooks/useCsvImport.js
import { useState } from "react";

export const useCsvImport = (handleWorkbookSelection, toast, baseToastConfig) => {
  const [isRemoteCsvLoading, setIsRemoteCsvLoading] = useState(false);

  const deriveGoogleSheetTitle = async (url) => {
    try {
      const parsed = new URL(url);
      if (!parsed.hostname.includes("docs.google.com") || !parsed.pathname.includes("/spreadsheets/")) return "";
      const response = await fetch(url.replace(/\/pub(\?[^#]*)?$/u, "/edit"));
      if (!response.ok) return "";
      const html = await response.text();
      const match = html.match(/<title[^>]*>([^<]+)<\/title>/iu);
      return match ? match[1].trim().replace(/\s*-\s*Google Sheets$/iu, "").trim() : "";
    } catch {
      return "";
    }
  };

  const deriveFallbackNameFromUrl = (url) => {
    try {
      const parsed = new URL(url);
      const segments = parsed.pathname.split("/").filter(s => s && s.toLowerCase() !== "pub");
      const candidate = segments[segments.length - 1] || parsed.hostname;
      return decodeURIComponent(candidate).replace(/[-_]/g, " ").trim();
    } catch {
      return "remote-source";
    }
  };

  const deriveFileNameFromSource = async (source) => {
    let name = (source.label || source.name || "").toString().trim();
    if (!name) name = await deriveGoogleSheetTitle(source.url);
    if (!name) name = deriveFallbackNameFromUrl(source.url);
    return `${name || "remote-source"}.csv`;
  };

  const handleImportCsvSource = async (source) => {
    if (!source?.url) return;
    
    const startedAt = Date.now();
    setIsRemoteCsvLoading(true);

    try {
      const fileName = await deriveFileNameFromSource(source);
      const response = await fetch(source.url);
      if (!response.ok) throw new Error("Unable to download CSV from that URL.");

      const blob = await response.blob();
      const file = new File([blob], fileName, { type: blob.type || "text/csv" });
      await handleWorkbookSelection(file, { sourceId: source.id || null, sourceType: "remote-csv" });
      
      const remaining = Math.max(0, 3000 - (Date.now() - startedAt));
      if (remaining) await new Promise(res => setTimeout(res, remaining));
      
      setIsRemoteCsvLoading(false);
      return true;
    } catch (error) {
      console.error("[useCsvImport] Failed to import CSV source", error);
      toast.error("Unable to fetch or read that CSV. Please verify the URL and try again.", baseToastConfig);
      setIsRemoteCsvLoading(false);
      return false;
    }
  };

  return { isRemoteCsvLoading, handleImportCsvSource };
};