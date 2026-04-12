// src/components/LoadingPanel.jsx
import { Loader2, X, EyeOff } from "lucide-react";
import { motion as Motion } from "framer-motion";

const LoadingPanel = ({ quote, progressLogs = [], onCancel, onHide }) => (
  <Motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.25 }}
    className="fixed inset-0 z-30 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 pb-[env(safe-area-inset-bottom,1rem)]"
    role="dialog"
    aria-modal="true"
    aria-label="Scraping in progress"
    aria-live="assertive"
  >
    <div className="relative flex w-full max-w-2xl max-h-[85vh] overflow-y-auto hide-scrollbar flex-col gap-3 sm:gap-4 rounded-t-3xl sm:rounded-4xl border border-white/15 bg-[#0d0b1a]/95 p-5 sm:p-8 text-center shadow-glass backdrop-blur-2xl">
      {/* Ambient top glow */}
      <div
        className="absolute -top-px left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
        aria-hidden="true"
      />

      {/* Cancel (X) button */}
      {onCancel && (
        <Motion.button
          whileHover={{ opacity: 0.85, rotate: 90 }}
          whileTap={{ opacity: 0.6 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          onClick={onCancel}
          aria-label="Cancel scraping operation"
          className="absolute top-4 right-4 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-red-500/50 bg-red-500/20 hover:bg-red-500/30 transition-colors"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5 text-red-400" aria-hidden="true" />
        </Motion.button>
      )}

      {/* Hide button (shown when not cancellable) */}
      {onHide && !onCancel && (
        <Motion.button
          whileHover={{ opacity: 0.85 }}
          whileTap={{ opacity: 0.6 }}
          onClick={onHide}
          aria-label="Hide loading panel"
          className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white hover:bg-black/80 transition-colors"
        >
          <EyeOff className="h-3 w-3" aria-hidden="true" />
          Hide
        </Motion.button>
      )}

      {/* Spinner */}
      <div
        className="mx-auto flex h-12 sm:h-14 w-12 sm:w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/8"
        aria-hidden="true"
      >
        <Loader2 className="h-5 sm:h-6 w-5 sm:w-6 animate-spin text-white" />
      </div>

      <p className="text-base sm:text-lg font-semibold text-white" aria-hidden="true">
        Scraping in progress…
      </p>

      <p className="text-xs sm:text-sm text-white/60">
        Rotating user agents · pacing requests · aggregating results
      </p>

      {/* Live progress log */}
      {progressLogs.length > 0 && (
        <div
          className="rounded-2xl border border-emerald-400/35 bg-black/90 p-3 sm:p-4 text-left text-xs sm:text-sm text-emerald-200 max-h-48 overflow-y-auto hide-scrollbar font-mono"
          aria-label="Live scraping log"
          aria-live="polite"
          aria-atomic="false"
          aria-relevant="additions"
        >
          <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-emerald-400/70">
            Live feed · wiretap
          </p>
          <ul className="space-y-1">
            {progressLogs.map((entry, index) => (
              <li
                key={`${entry}-${index}`}
                className="flex items-start gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/75 shrink-0 mt-1.5" aria-hidden="true" />
                <span className="break-words text-[11px] sm:text-xs text-emerald-200/85">
                  {entry}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rotating quote */}
      {quote && (
        <Motion.blockquote
          initial={{ scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.18 }}
          className="rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4 text-xs sm:text-sm text-white/75"
          aria-label={`Quote: ${quote.text} — ${quote.author}`}
        >
          <p className="italic">"{quote.text}"</p>
          <span className="mt-2 block text-xs text-white/50 italic">
            — {quote.author}
          </span>
        </Motion.blockquote>
      )}

      {/* Bottom cancel button */}
      {onCancel && (
        <Motion.button
          whileHover={{ opacity: 0.85 }}
          whileTap={{ opacity: 0.6 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          onClick={onCancel}
          aria-label="Cancel scraping operation"
          className="mt-2 px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Cancel Operation
        </Motion.button>
      )}
    </div>
  </Motion.div>
);

export default LoadingPanel;
