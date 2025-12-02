// src/components/BulkModePage/SummaryHeader.jsx
import { motion as Motion } from "framer-motion";
import { Users, Download } from "lucide-react";

export const SummaryHeader = ({ 
  profileCount, 
  onDownload, 
  downloadReady,
  children 
}) => {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[28px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-inner-card"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between sm:justify-start">
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">Scholar</p>
          <div className="flex items-center gap-2 text-sm text-white/70 sm:ml-auto">
            <Users className="h-4 w-4 text-white/60" />
            <span>{profileCount} profile{profileCount === 1 ? "" : "s"} processed.</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          {children}

          {downloadReady && (
            <button
              type="button"
              onClick={onDownload}
              className="flex items-center gap-2 rounded-full border border-emerald-300/60 bg-emerald-500/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition hover:bg-emerald-400 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Excel</span>
            </button>
          )}
        </div>
      </div>
    </Motion.div>
  );
};
