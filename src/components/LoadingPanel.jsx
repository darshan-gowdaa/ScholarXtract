import { Loader2 } from "lucide-react";
import { motion as Motion } from "framer-motion";

const LoadingPanel = ({ quote, progressLogs = [] }) => (
  <Motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
  >
    <div className="flex w-full max-w-2xl flex-col gap-3 sm:gap-4 rounded-2xl sm:rounded-4xl border border-white/15 bg-white/10 p-4 sm:p-8 text-center shadow-glass">
      <div className="mx-auto flex h-12 sm:h-14 w-12 sm:w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
        <Loader2 className="h-5 sm:h-6 w-5 sm:w-6 animate-spin text-white" />
      </div>
      <p className="text-base sm:text-lg font-semibold text-white">
        Scraping in progress…
      </p>
      <p className="text-xs sm:text-sm text-white/70">
        Rotating user agents, pacing requests, accumulate live.
      </p>
      {progressLogs.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-black/25 p-3 sm:p-4 text-left text-xs sm:text-sm text-white/80 max-h-48 overflow-y-auto">
          <p className="mb-2 text-xs uppercase tracking-[0.4em] text-white/50">
            Live feed
          </p>
          <ul className="space-y-1">
            {progressLogs.map((entry, index) => (
              <li key={`${entry}-${index}`} className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-white/50 flex-shrink-0 mt-0.5" />
                <span className="break-words">{entry}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {quote && (
        <blockquote className="rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4 text-xs sm:text-sm text-white/80">
          “{quote.text}”
          <span className="mt-2 block text-xs text-white/60">
            — {quote.author}
          </span>
        </blockquote>
      )}
    </div>
  </Motion.div>
);

export default LoadingPanel;
