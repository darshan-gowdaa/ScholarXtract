// src/components/LoadingPanel.jsx
import { Loader2, X, EyeOff } from "lucide-react";
import { motion as Motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const LoadingPanel = ({ quote, quotes, progressLogs = [], onCancel, onHide }) => {
  const contentRef = useRef(null);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const quoteList = quotes && quotes.length ? quotes : quote ? [quote] : [];

  // Rotate through available quotes every few seconds while the panel is mounted.
  useEffect(() => {
    if (!quoteList.length) return undefined;
    setQuoteIndex(0);
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % quoteList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [quoteList.length]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (contentRef.current && !contentRef.current.contains(event.target) && onHide) {
        onHide();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onHide]);

  const ActionButton = onCancel ? (
    <Motion.button
      whileHover={{ opacity: 0.8, rotate: 90 }}
      whileTap={{ opacity: 0.6 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={onCancel}
      className="absolute top-4 right-4 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-red-500/50 bg-red-500/20 hover:bg-red-500/30 transition-colors z-10"
      aria-label="Cancel scraping"
    >
      <X className="h-4 w-4 sm:h-5 sm:w-5 text-red-400" />
    </Motion.button>
  ) : onHide ? (
    <Motion.button
      whileHover={{ opacity: 0.8 }}
      whileTap={{ opacity: 0.6 }}
      onClick={onHide}
      className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white hover:bg-black/80 transition-colors z-10"
    >
      <EyeOff className="h-3 w-3" />
      Hide
    </Motion.button>
  ) : null;

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <Motion.div 
        ref={contentRef} 
        layout
        className="relative flex w-full max-w-2xl flex-col gap-3 sm:gap-4 rounded-2xl sm:rounded-4xl border border-white/15 bg-white/10 p-4 sm:p-8 text-center shadow-glass"
      >
        {ActionButton}

        <Motion.div layout className="mx-auto flex h-12 sm:h-14 w-12 sm:w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
          <Loader2 className="h-5 sm:h-6 w-5 sm:w-6 animate-spin text-white" />
        </Motion.div>

        <Motion.div layout>
          <Motion.p layout className="text-base sm:text-lg font-semibold text-white">
            Scraping in progress…
          </Motion.p>
          <Motion.p layout className="text-xs sm:text-sm text-white/70 mt-1">
            Contacting Google Scholar via ScraperAPI (rotating proxies)…
          </Motion.p>
          <Motion.p layout className="text-xs sm:text-sm text-white/70">
            Walking through result pages and collecting publications…
          </Motion.p>
        </Motion.div>

        {progressLogs.length > 0 && (
          <Motion.div
            layout
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-emerald-400/40 bg-black/90 p-3 sm:p-4 text-left text-xs sm:text-sm text-emerald-200 max-h-48 overflow-y-auto scrollbar-thin font-mono"
          >
            <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-emerald-400/80">
              Live feed · wiretap
            </p>
            <ul className="space-y-1">
              {progressLogs.map((entry, index) => (
                <Motion.li
                  layout
                  key={`${entry}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="flex items-start gap-2"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80 shrink-0 mt-0.5 animate-pulse" />
                  <span className="wrap-break-word text-[11px] sm:text-xs text-emerald-200/90">
                    {entry}
                  </span>
                </Motion.li>
              ))}
            </ul>
          </Motion.div>
        )}

        {quoteList.length > 0 && (
          <Motion.blockquote
            layout
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4 text-sm sm:text-base text-white/80"
          >
            <p className="italic font-serif">"{quoteList[quoteIndex].text}"</p>
            <span className="mt-2 block text-xs sm:text-sm text-white/60 not-italic">
              — {quoteList[quoteIndex].author}
            </span>
          </Motion.blockquote>
        )}

        {onCancel && (
          <Motion.button
            layout
            whileHover={{ opacity: 0.8 }}
            whileTap={{ opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={onCancel}
            className="mt-2 px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <X className="h-4 w-4" />
            Cancel Operation
          </Motion.button>
        )}
      </Motion.div>
    </Motion.div>
  );
};

export default LoadingPanel;
