// src/components/BulkModePage/LoadingIndicator.jsx
import { Loader2 } from "lucide-react";

export const LoadingIndicator = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-emerald-50 shadow-[0_10px_30px_rgba(16,185,129,0.45)]">
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
      <span>Loading spreadsheet…</span>
    </div>
  );
};