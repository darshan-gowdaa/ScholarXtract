// src/components/BulkUploadPanel.jsx
import { useEffect, useRef, useState } from "react";
import { Upload, FileSpreadsheet, Trash2, Loader2, Play, Download } from "lucide-react";
import { clsx } from "clsx";

const STATUS_STYLES = {
  pending: "bg-white/10 text-white/70 border-white/10",
  running: "bg-amber-500/20 text-amber-200 border-amber-500/40",
  success: "bg-emerald-500/15 text-emerald-200 border-emerald-500/40",
  error: "bg-rose-500/15 text-rose-200 border-rose-500/40",
};

const StatusBadge = ({ status }) => (
  <span className={clsx("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold transition", STATUS_STYLES[status])}>
    {status === "running" && <Loader2 className="h-3 w-3 animate-spin" />}
    {status.toUpperCase()}
  </span>
);

const ActionButtons = ({ isBatchRunning, batchJobs, batchDownloadReady, onStartBatch, onDownloadBatch }) => {
  const isStartDisabled = !batchJobs.length || isBatchRunning;
  
  return (
    <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
      <button
        type="button"
        onClick={onStartBatch}
        disabled={isStartDisabled}
        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-black shadow-lg transition-all hover:shadow-xl hover:shadow-white/20 disabled:opacity-60 disabled:shadow-none"
      >
        {isBatchRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
        <span>{isBatchRunning ? "Running…" : "Start"}</span>
      </button>
      <button
        type="button"
        onClick={onDownloadBatch}
        disabled={!batchDownloadReady}
        className="group inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-500/15 px-4 py-2 text-xs sm:text-sm font-semibold uppercase tracking-widest text-emerald-200 transition-all hover:bg-emerald-500/25 disabled:opacity-50"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Export</span>
      </button>
    </div>
  );
};

const BulkUploadPanel = ({
  batchJobs,
  uploadError,
  isBatchRunning,
  runningJob,
  completedJobs,
  batchDownloadReady,
  onSelectFile,
  onStartBatch,
  onResetBatch,
  onDownloadBatch,
}) => {
  const scrollRef = useRef(null);
  const [isBrowseDisabled, setIsBrowseDisabled] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setIsBrowseDisabled(true);
      onSelectFile(e.target.files[0]);
      e.target.value = "";
      setTimeout(() => setIsBrowseDisabled(false), 5000);
    }
  };

  const hasJobs = batchJobs.length > 0;
  const showUploadHeader = !hasJobs || (!isBatchRunning && batchDownloadReady);
  const progress = hasJobs ? Math.round((completedJobs / batchJobs.length) * 100) : 0;

  useEffect(() => {
    if (!scrollRef.current || !runningJob) return;
    const activeEl = scrollRef.current.querySelector(`[data-job-id="${runningJob.id}"]`);
    if (activeEl) activeEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [runningJob]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 shadow-inner-card backdrop-blur-xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/50">Bulk mode</p>
          <h3 className="text-lg sm:text-xl font-semibold text-white mt-0.5">
            {showUploadHeader ? "Upload Excel file" : "Actions"}
          </h3>
        </div>

        {showUploadHeader ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isBrowseDisabled || isBatchRunning}
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/25 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 transition-colors disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              <label className="cursor-pointer">
                Browse
                <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" onChange={handleFileChange} />
              </label>
            </button>
            <button
              type="button"
              onClick={onResetBatch}
              disabled={isBatchRunning || (!batchJobs.length && !uploadError)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70 hover:bg-white/10 transition disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <ActionButtons {...{ isBatchRunning, batchJobs, batchDownloadReady, onStartBatch, onDownloadBatch }} />
        )}
      </div>

      {uploadError && (
        <p className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-sm text-rose-100">
          {uploadError}
        </p>
      )}

      <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/5 p-4">
        {!hasJobs ? (
          <div className="flex flex-col items-center justify-center gap-3 py-8 text-center text-white/60">
            <FileSpreadsheet className="h-10 w-10 text-white/30" />
            <p className="text-sm">Queue is empty. Import a workbook to start.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-medium uppercase tracking-widest text-white/60">
                <span>{completedJobs}/{batchJobs.length} Completed</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              {runningJob && (
                <p className="text-xs text-white/50 truncate">
                  Pulling: <span className="text-white">{runningJob.profileName || runningJob.url}</span>
                </p>
              )}
            </div>

            <div ref={scrollRef} className="max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-black/20">
              {/* Mobile Card View */}
              <div className="sm:hidden">
                {batchJobs.map((job, i) => (
                  <div key={job.id} data-job-id={job.id} className="border-b border-white/5 p-3 last:border-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className={clsx("truncate text-sm font-medium", job.status === "success" ? "text-white" : "text-emerald-100/80 italic")}>
                          {job.profileName || "Unknown Profile"}
                        </p>
                        <p className="truncate text-[10px] text-white/40">{job.url}</p>
                      </div>
                      <span className="shrink-0 text-[10px] text-white/40">#{i + 1}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <StatusBadge status={job.status} />
                      <span className="text-[11px] text-white/60 font-medium">{job.records ? `${job.records} records` : "—"}</span>
                    </div>
                    {job.error && <p className="mt-2 text-[10px] text-rose-300 bg-rose-500/10 p-1.5 rounded">{job.error}</p>}
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <table className="hidden sm:table w-full text-sm">
                <thead className="sticky top-0 z-10 bg-white/10 backdrop-blur-md text-left text-[10px] uppercase tracking-widest text-white/70 font-semibold">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Profile</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Records</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {batchJobs.map((job, index) => (
                    <tr key={job.id} data-job-id={job.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-2.5 text-white/50 w-12">{index + 1}</td>
                      <td className="px-4 py-2.5 max-w-xs">
                        <p className={clsx("truncate font-medium", job.status === "success" ? "text-white" : "text-emerald-100/80 italic")}>
                          {job.profileName || "—"}
                        </p>
                        <p className="truncate text-[11px] text-white/40">{job.url}</p>
                        {job.error && <p className="truncate text-[11px] text-rose-300 mt-0.5">{job.error}</p>}
                      </td>
                      <td className="px-4 py-2.5 w-32"><StatusBadge status={job.status} /></td>
                      <td className="px-4 py-2.5 text-center w-24 text-white/80">{job.records || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default BulkUploadPanel;
