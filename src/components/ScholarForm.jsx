import { motion as Motion } from "framer-motion";
import {
  Database,
  ShieldCheck,
  GaugeCircle,
  Zap,
  Wand2,
  ExternalLink,
} from "lucide-react";
import {
  SCRAPE_MODES,
  getRandomExampleUrl,
} from "../constants/appConstants.js";

const ScholarForm = ({
  profileUrl,
  scrapeMode,
  isLoading,
  downloadReady,
  hasUrlInput,
  exampleUrl,
  onSubmit,
  onDownload,
  onSetProfileUrl,
  onSetScrapeMode,
  openScholarSearch,
}) => {
  const ModeIcons = {
    slow: ShieldCheck,
    medium: GaugeCircle,
    fast: Zap,
  };

  const activeMode = SCRAPE_MODES[scrapeMode] ?? SCRAPE_MODES.medium;

  const handleUrlKeyDown = (event) => {
    if (event.key !== "Enter" || !hasUrlInput) return;
    event.preventDefault();
    onSubmit(event);
  };

  return (
    <Motion.form
      onSubmit={onSubmit}
      className="relative z-10 rounded-2xl sm:rounded-[32px] border border-white/10 bg-white/5 p-4 sm:p-6 shadow-glass backdrop-blur-2xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <label className="text-xs sm:text-sm uppercase tracking-[0.2em] text-white/60">
        Scholar URL
      </label>
      <div className="mt-2 sm:mt-3 rounded-2xl border border-white/15 bg-black/20 p-3 sm:p-4 shadow-inner-card">
        <div className="relative">
          <input
            type="url"
            value={profileUrl}
            onChange={(event) => onSetProfileUrl(event.target.value)}
            onKeyDown={handleUrlKeyDown}
            placeholder="https://scholar.google.com/citations?user=XXXXXXXXXXX"
            className="w-full rounded-2xl border border-transparent bg-transparent pr-32 text-sm sm:pr-44 sm:text-lg text-white placeholder:text-white/35 focus:border-transparent focus-visible:outline-none focus-visible:ring-0"
          />
          {!hasUrlInput ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-end pr-2 sm:pr-4">
              <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => onSetProfileUrl(getRandomExampleUrl())}
                  className="hidden sm:flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Use example
                </button>
                <button
                  type="button"
                  onClick={() => onSetProfileUrl(getRandomExampleUrl())}
                  className="flex sm:hidden items-center gap-1 rounded-2xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                  title="Use example"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={openScholarSearch}
                  className="hidden sm:flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-4 sm:px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Scholar Search
                </button>
                <button
                  type="button"
                  onClick={openScholarSearch}
                  className="flex sm:hidden items-center gap-1 rounded-2xl border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                  title="Open Scholar Search"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="absolute top-1/2 right-2 sm:right-3 flex -translate-y-1/2 items-center gap-2">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-1 sm:gap-2 rounded-full bg-white/90 px-3 sm:px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition hover:bg-white focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Database className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Fetch Data</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs sm:text-sm text-white/60">
        Paste the profile link just like Google search. Example:{" "}
        <span className="font-mono text-white/80 text-xs break-all">
          {exampleUrl}
        </span>
      </p>

      <div className="mt-4 sm:mt-6">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">
            Speed modes
          </p>
          <div className="mt-3 sm:mt-4 grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-3">
            {Object.entries(SCRAPE_MODES).map(([key, config]) => {
              const Icon = ModeIcons[key];
              const isActive = scrapeMode === key;
              const accent =
                key === "slow"
                  ? "text-emerald-300 border-emerald-300/50"
                  : key === "medium"
                  ? "text-sky-300 border-sky-300/40"
                  : "text-rose-300 border-rose-400/40";
              return (
                <label
                  key={key}
                  className={`group relative flex cursor-pointer flex-col gap-1 sm:gap-2 rounded-2xl border bg-black/20 p-2 sm:p-3 transition hover:border-white/40 ${
                    isActive ? "border-white/60 bg-white/10" : "border-white/10"
                  }`}
                >
                  <input
                    type="radio"
                    name="scrape-mode"
                    value={key}
                    checked={isActive}
                    onChange={() => onSetScrapeMode(key)}
                    className="sr-only"
                  />
                  <div className={`flex items-center gap-2 ${accent}`}>
                    {Icon && <Icon className="h-4 w-4" strokeWidth={1.75} />}
                    <span className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em]">
                      {config.label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/70">
                    {config.subtitle}
                  </p>
                  <p className="text-xs text-white/50">
                    {config.delaySeconds}s pause
                  </p>
                </label>
              );
            })}
          </div>
          <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-white/60">
            {activeMode.helper}
          </p>
        </div>
      </div>
    </Motion.form>
  );
};

export default ScholarForm;
