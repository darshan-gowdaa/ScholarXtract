// src/components/ScholarForm.jsx
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  GaugeCircle,
  Zap,
  Wand2,
  ExternalLink,
  RefreshCcw,
  ArrowRight,
} from "lucide-react";
import {
  SCRAPE_MODES,
  getRandomExampleUrl,
} from "../../constants/appConstants.js";

const ScholarForm = ({
  profileUrl,
  scrapeMode,
  isLoading,
  hasUrlInput,
  exampleUrl,
  onSubmit,
  onSetProfileUrl,
  onSetScrapeMode,
  openScholarSearch,
}) => {
  const ModeIcons = {
    slow:   ShieldCheck,
    medium: GaugeCircle,
    fast:   Zap,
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
      aria-label="Google Scholar profile extractor"
      aria-busy={isLoading}
      className="relative z-10 rounded-2xl sm:rounded-[32px] border border-white/10 bg-white/5 px-3 py-2.5 sm:px-5 sm:py-4 shadow-glass backdrop-blur-2xl panel-contain"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <label
        htmlFor="scholar-url"
        className="text-xs sm:text-sm uppercase tracking-[0.2em] text-white/60 pl-1"
      >
        Scholar URL
      </label>

      <div className="group mt-2 sm:mt-3 rounded-2xl border border-white/15 bg-black/20 p-3 sm:p-4 shadow-inner-card transition-colors duration-300 focus-within:border-white/30 focus-within:bg-black/30 focus-within:shadow-[0_0_20px_-5px_rgba(115,192,244,0.15)]">
        <div className="relative">
          <input
            id="scholar-url"
            type="url"
            value={profileUrl}
            onChange={(event) => onSetProfileUrl(event.target.value)}
            onKeyDown={handleUrlKeyDown}
            placeholder="https://scholar.google.com/citations?user=XXXXXXXXXXX"
            autoComplete="url"
            spellCheck={false}
            className="w-full rounded-2xl border border-transparent bg-transparent pr-14 text-sm sm:pr-32 sm:text-lg text-white placeholder:text-white/30 focus:border-transparent focus-visible:outline-none focus-visible:ring-0 transition-opacity font-mono"
          />

          {!hasUrlInput ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-end">
              <div className="pointer-events-auto flex items-center justify-end gap-2">
                {/* Desktop buttons */}
                <button
                  type="button"
                  onClick={() => onSetProfileUrl(getRandomExampleUrl())}
                  aria-label="Load a random example Scholar URL"
                  className="hidden sm:flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white/80 backdrop-blur transition-all duration-200 hover:bg-white/10 hover:border-white/40 hover:text-white hover:shadow-lg hover:shadow-white/5 active:bg-white/5"
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Example
                </button>

                <button
                  type="button"
                  onClick={openScholarSearch}
                  aria-label="Open Google Scholar in new tab"
                  className="hidden sm:flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white/80 backdrop-blur transition-all duration-200 hover:bg-white/10 hover:border-white/40 hover:text-white hover:shadow-lg hover:shadow-white/5 active:bg-white/5"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Search
                </button>

                {/* Mobile icon-only buttons */}
                <button
                  type="button"
                  onClick={() => onSetProfileUrl(getRandomExampleUrl())}
                  aria-label="Load a random example Scholar URL"
                  title="Load example URL"
                  className="flex sm:hidden items-center justify-center h-8 w-8 rounded-lg border border-white/20 bg-white/5 text-white/80 backdrop-blur transition-all duration-200 hover:bg-white/10 hover:border-white/40 active:bg-white/5"
                >
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={openScholarSearch}
                  aria-label="Open Google Scholar in new tab"
                  title="Open Google Scholar"
                  className="flex sm:hidden items-center justify-center h-8 w-8 rounded-lg border border-white/20 bg-white/5 text-white/80 backdrop-blur transition-all duration-200 hover:bg-white/10 hover:border-white/40 active:bg-white/5"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="absolute top-1/2 right-0 flex -translate-y-1/2 items-center gap-2">
              <button
                type="submit"
                disabled={isLoading}
                aria-label={isLoading ? "Fetching scholar profile…" : "Fetch scholar profile"}
                title="Fetch profile"
                className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-bold uppercase tracking-wider text-black shadow-md transition-all duration-200 hover:bg-white hover:shadow-[0_0_18px_rgba(255,255,255,0.25)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <ArrowRight className="h-4 w-4 sm:hidden" aria-hidden="true" />
                <RefreshCcw className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
                <span className="hidden sm:inline">Fetch</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 text-xs sm:text-sm text-white/55 flex flex-col sm:block pl-1">
        <span className="opacity-80">Paste the profile link just like Google search. </span>
        <span className="mt-1 sm:mt-0 sm:ml-1 inline-flex flex-wrap gap-1">
          <span className="opacity-60">Example:</span>
          <span className="font-mono text-white/85 break-all bg-white/5 px-1.5 rounded border border-white/10">
            {exampleUrl}
          </span>
        </span>
      </div>

      {/* Speed modes — wrapped in fieldset for screen readers */}
      <div className="mt-6 sm:mt-8">
        <fieldset className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
          <legend className="text-xs uppercase tracking-[0.2em] text-white/60 pl-1 pb-1">
            Speed modes
          </legend>
          <div className="mt-2 sm:mt-3 grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-3">
            {Object.entries(SCRAPE_MODES).map(([key, config]) => {
              const Icon = ModeIcons[key];
              const isActive = scrapeMode === key;
              const activeStyle = isActive
                ? "border-white/60 bg-white/10 shadow-lg ring-1 ring-white/10"
                : "border-white/10 hover:border-white/25 hover:bg-white/5 opacity-65 hover:opacity-100";

              const accentColor =
                key === "slow"   ? "text-emerald-300" :
                key === "medium" ? "text-sky-300"     : "text-rose-300";

              const barColor =
                key === "slow"   ? "bg-emerald-400" :
                key === "medium" ? "bg-sky-400"     : "bg-rose-400";

              return (
                <label
                  key={key}
                  className={`group relative flex cursor-pointer flex-col gap-1 sm:gap-2 rounded-2xl border p-3 transition-all duration-200 ease-out ${activeStyle}`}
                >
                  <input
                    type="radio"
                    name="scrape-mode"
                    value={key}
                    checked={isActive}
                    onChange={() => onSetScrapeMode(key)}
                    className="sr-only"
                  />
                  <div className={`flex items-center gap-2 transition-colors ${accentColor}`}>
                    {Icon && <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />}
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-white/90">
                      {config.label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/65">
                    {config.subtitle}
                  </p>
                  <div className="mt-auto pt-2 flex items-center gap-2">
                    <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full ${key === "slow" ? "w-1/3" : key === "medium" ? "w-2/3" : "w-full"} ${barColor} opacity-75 transition-[width] duration-500`}
                      />
                    </div>
                    <p className="text-[10px] text-white/45 font-mono" aria-label={`${config.delaySeconds} second delay`}>
                      {config.delaySeconds}s
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <Motion.p
              key={activeMode.helper}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="mt-3 text-xs sm:text-sm text-white/45 pl-1 italic"
              aria-live="polite"
            >
              {activeMode.helper}
            </Motion.p>
          </AnimatePresence>
        </fieldset>
      </div>
    </Motion.form>
  );
};

export default ScholarForm;
