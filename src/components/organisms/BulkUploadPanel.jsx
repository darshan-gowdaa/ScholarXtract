// src/components/BulkUploadPanel.jsx
import { useEffect, useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  Trash2,
  Loader2,
  Play,
  Download,
  X,
} from "lucide-react";
import { clsx } from "clsx";
import ExportMenu from "../molecules/ExportMenu.jsx";

const statusStyles = {
  pending: "bg-white/10 text-white/70 border-white/10",
  running: "bg-amber-500/20 text-amber-200 border-amber-500/40",
  success: "bg-emerald-500/15 text-emerald-200 border-emerald-500/40",
  error: "bg-rose-500/15 text-rose-200 border-rose-500/40",
};

const ActionButtons = ({
  isBatchRunning,
  batchJobs,
  batchDownloadReady,
  onStartBatch,
  onDownloadBatch,
}) => (
  <>
    <button
      type="button"
      onClick={onStartBatch}
      disabled={!batchJobs.length || isBatchRunning || batchDownloadReady}
      className={clsx(
        "col-span-2 sm:col-auto w-full sm:w-auto min-h-[44px] group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2 text-sm font-bold uppercase tracking-[0.2em] text-black shadow-lg transition-all hover:shadow-xl hover:shadow-white/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none cursor-pointer",
        isBatchRunning && "opacity-80"
      )}
    >
      {isBatchRunning ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Running…</span>
        </>
      ) : (
        <>
          <Play className="h-4 w-4" />
          <span>Start</span>
        </>
      )}
    </button>
    <div className="col-span-1 w-full sm:w-auto h-full">
      <ExportMenu onExport={onDownloadBatch} disabled={!batchDownloadReady} buttonText="Export" className="w-full h-full min-h-[44px] cursor-pointer" />
    </div>
  </>
);

const BulkUploadPanel = ({
  batchJobs,
  uploadError,
  isBatchRunning,
  runningJob,
  completedJobs,
  batchDownloadReady,
  onOpenImportDialog,
  onStartBatch,
  onResetBatch,
  onDownloadBatch,
  lastCompletedJobId,
  onRemoveJob,
}) => {
  const sectionRef = useRef(null);
  const tableContainerRef = useRef(null);

  // track row flash
  const [flashEntry, setFlashEntry] = useState({ id: null, status: null });
  const prevLastCompletedRef = useRef(null);

  const hasJobs = batchJobs.length > 0;
  const allJobsFinished =
    hasJobs &&
    !isBatchRunning &&
    batchJobs.every(
      (job) => job.status === "success" || job.status === "error"
    );
  const showUploadHeader = !hasJobs || allJobsFinished;
  const overallProgress = hasJobs
    ? Math.round((completedJobs / batchJobs.length) * 100)
    : 0;

  // scroll running row into view
  useEffect(() => {
    if (!tableContainerRef.current || !runningJob) return;
    const row = tableContainerRef.current.querySelector(
      `[data-job-id="${runningJob.id}"]`
    );
    if (row) {
      row.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [runningJob]);

  // flash row and scroll on job finish
  useEffect(() => {
    if (!lastCompletedJobId) return;
    if (lastCompletedJobId === prevLastCompletedRef.current) return;
    prevLastCompletedRef.current = lastCompletedJobId;

    const job = batchJobs.find((j) => j.id === lastCompletedJobId);
    if (!job) return;

    // apply flash
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFlashEntry({ id: lastCompletedJobId, status: job.status });
    const clearFlash = setTimeout(() => setFlashEntry({ id: null, status: null }), 1500);

    // scroll row in table
    if (tableContainerRef.current) {
      const row = tableContainerRef.current.querySelector(
        `[data-job-id="${lastCompletedJobId}"]`
      );
      if (row) {
        row.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    // scroll card
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    return () => clearTimeout(clearFlash);
  }, [lastCompletedJobId, batchJobs]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-inner-card backdrop-blur-xl px-4 py-5 sm:px-6 sm:py-7"
    >
      {hasJobs && (
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/[0.07]">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-300 transition-[width] duration-700 ease-out"
            style={{ width: `${overallProgress}%` }}
          />

          {/* Indeterminate shimmer on the unfilled portion while running */}
          {isBatchRunning && overallProgress < 100 && (
            <div
              className="absolute top-0 h-full overflow-hidden"
              style={{ left: `${overallProgress}%`, right: 0 }}
            >
              <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-progress-shimmer" />
            </div>
          )}
          {/* Subtle glow beneath the fill */}
          {overallProgress > 0 && (
            <div
              className="absolute top-0 h-[6px] -mt-[3px] bg-emerald-400/30 blur-sm transition-[width] duration-700"
              style={{ width: `${overallProgress}%` }}
            />
          )}
        </div>
      )}

      {/* ── Header row ── */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">
            Bulk mode
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-white mt-1">
            Upload an Excel file of Scholar links
          </h3>
        </div>
        {showUploadHeader ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenImportDialog}
              disabled={isBatchRunning}
              className="inline-flex items-center gap-2 rounded-2xl border border-dashed border-white/25 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Upload className="h-4 w-4" />
              <span>Import</span>
            </button>
          </div>
        ) : null}
      </div>

      {uploadError && (
        <p className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-sm text-rose-100">
          {uploadError}
        </p>
      )}

      <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/5 p-4">
        {batchJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-6 text-center text-white/60">
            <FileSpreadsheet className="h-12 w-12 text-white/30" />
            <p className="text-sm">
              Queue is empty.
              <br />
              Import a workbook to start the multi-profile run.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs uppercase tracking-[0.3em] text-white/50 w-full sm:w-auto text-center sm:text-left">
                Actions
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-row items-center sm:justify-end gap-3 w-full sm:w-auto">
                <ActionButtons
                  isBatchRunning={isBatchRunning}
                  batchJobs={batchJobs}
                  batchDownloadReady={batchDownloadReady}
                  onStartBatch={onStartBatch}
                  onDownloadBatch={onDownloadBatch}
                />
                <button
                  type="button"
                  onClick={onResetBatch}
                  className="col-span-2 w-full sm:w-auto inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-xs sm:text-sm text-white/70 hover:text-white hover:border-white/40 cursor-pointer transition disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isBatchRunning}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="space-y-1 mt-6 sm:mt-4">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-white/60">
                <span className="font-semibold text-white">
                  {completedJobs}/{batchJobs.length} done
                </span>
                {isBatchRunning && runningJob && (
                  <span>
                    Currently pulling{" "}
                    <span className="text-white font-medium">
                      {runningJob.profileName || runningJob.url}
                    </span>
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/40">
                <span>Loading progress</span>
                <span>{overallProgress}%</span>
              </div>
            </div>

            {/* Jobs table */}
            <div
              ref={tableContainerRef}
              className="mt-4 max-h-[380px] w-full overflow-y-auto overflow-x-auto rounded-2xl border border-white/10 hide-scrollbar"
            >
              <table className="w-full min-w-[600px] table-auto border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-ink/80 text-white/65 backdrop-blur-xl border-b border-white/10 font-medium">
                  <tr className="uppercase text-[10px] tracking-[0.25em]">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Profile URL</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-center">Records</th>
                    <th className="px-3 py-3 text-center w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {batchJobs.map((job, index) => {
                    const isFlashing = flashEntry.id === job.id;
                    return (
                      <tr
                        key={job.id}
                        data-job-id={job.id}
                        className={clsx(
                          "border-b border-white/5 last:border-b-0 text-white/80 transition-colors duration-150 hover:bg-white/[0.04]",
                          isFlashing && flashEntry.status === "success" && "row-flash-success",
                          isFlashing && flashEntry.status === "error" && "row-flash-error"
                        )}
                      >
                        <td className="px-4 py-3 text-white/60 font-mono">{index + 1}</td>
                        <td className="px-4 py-3 break-all">
                          <p
                            className={clsx(
                              "font-semibold text-sm",
                              job.status === "success"
                                ? "text-white"
                                : "text-emerald-200/90 italic"
                            )}
                          >
                            {job.profileName || "—"}
                          </p>
                          <p className="text-[11px] text-white/50 mt-1 line-clamp-1">{job.url}</p>
                          {job.error && (
                            <p className="text-[11px] text-rose-300/90 mt-1 leading-snug">
                              {job.error}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={clsx(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] sm:text-[11px] font-semibold tracking-wider transition-all duration-300",
                              statusStyles[job.status]
                            )}
                          >
                            {job.status === "running" && (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            )}
                            {job.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-mono">
                          {job.records ? `${job.records} fetched` : "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {(!isBatchRunning || job.status !== 'running') && onRemoveJob ? (
                            <button
                               onClick={() => onRemoveJob(job.id)}
                               aria-label="Remove job"
                               title="Remove job"
                               className="text-white/30 hover:text-rose-400 transition-colors p-1"
                            >
                               <X className="h-4 w-4" />
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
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