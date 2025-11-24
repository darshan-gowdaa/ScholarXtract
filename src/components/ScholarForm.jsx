import { motion as Motion } from "framer-motion";
import { Loader2, Download, Sparkles } from "lucide-react";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const ScholarForm = ({
  profileUrl,
  maxPages,
  delaySeconds,
  isLoading,
  downloadReady,
  hasArticles,
  hasUrlInput,
  exampleUrl,
  onSubmit,
  onDownload,
  onSetProfileUrl,
  onSetMaxPages,
  onSetDelaySeconds,
  openScholarSearch,
}) => {
  const handlePagesChange = (event) => {
    const parsed = Number(event.target.value);
    if (!Number.isFinite(parsed)) return;
    onSetMaxPages(clamp(parsed, 1, 20));
  };

  const handleDelayChange = (event) => {
    const parsed = Number(event.target.value);
    if (!Number.isFinite(parsed)) return;
    onSetDelaySeconds(clamp(parsed, 5, 30));
  };

  const handleUrlKeyDown = (event) => {
    if (event.key !== "Enter" || !hasUrlInput) return;
    event.preventDefault();
    onSubmit(event);
  };

  return (
    <Motion.form
      onSubmit={onSubmit}
      className="relative z-10 rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur-2xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <label className="text-sm uppercase tracking-[0.2em] text-white/60">
        Scholar URL
      </label>
      <div className="mt-3 rounded-2xl border border-white/15 bg-black/20 p-4 shadow-inner-card">
        <div className="relative">
          <input
            type="url"
            value={profileUrl}
            onChange={(event) => onSetProfileUrl(event.target.value)}
            onKeyDown={handleUrlKeyDown}
            placeholder="https://scholar.google.com/citations?user=XXXXXXXXXXX"
            className="w-full rounded-2xl border border-transparent bg-transparent pr-44 text-lg text-white placeholder:text-white/35 focus:border-transparent focus-visible:outline-none focus-visible:ring-0"
          />
          {!hasUrlInput ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-end pr-4">
              <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onSetProfileUrl(exampleUrl)}
                  className="rounded-2xl border border-white/30 bg-white/10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                >
                  Use example
                </button>
                <button
                  type="button"
                  onClick={openScholarSearch}
                  className="rounded-2xl border border-white/30 bg-white/10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 shadow-lg backdrop-blur transition hover:border-white/60 focus-visible:outline-none focus-visible:ring-0"
                >
                  Open Google Scholar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
              className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink shadow-lg transition hover:bg-white focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fetch citations
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm text-white/60">
        Paste the profile link just like Google search. Example:{" "}
        <span className="font-mono text-white/80">{exampleUrl}</span>
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">
            Max pages
          </p>
          <input
            type="number"
            min={1}
            max={20}
            value={maxPages}
            onChange={handlePagesChange}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-white/40 focus:outline-none"
          />
          <p className="mt-1 text-xs text-white/60">
            Keep it &lt; 20 to avoid throttling
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">
            Delay (sec)
          </p>
          <input
            type="number"
            min={5}
            max={30}
            value={delaySeconds}
            onChange={handleDelayChange}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-white focus:border-white/40 focus:outline-none"
          />
          <p className="mt-1 text-xs text-white/60">
            Adds +5s cushion automatically
          </p>
        </div>
        <div className="flex flex-col justify-end gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-accent-rose/20 via-transparent to-accent-sun/20 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/70">
            Actions
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-base font-semibold text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Scraping…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Fetch publications
              </>
            )}
          </button>
          <div className="space-y-2">
            <button
              type="button"
              onClick={onDownload}
              disabled={isLoading || !hasArticles || !downloadReady}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/30 px-4 py-3 text-base font-semibold text-white transition hover:border-white disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-white/50"
            >
              <Download className="h-4 w-4" />
              {downloadReady ? "Download XLSX" : "Preparing data…"}
            </button>
            {!downloadReady && (
              <p className="text-xs text-white/60">
                Download unlocks after the prep step.
              </p>
            )}
          </div>
        </div>
      </div>
    </Motion.form>
  );
};

export default ScholarForm;

