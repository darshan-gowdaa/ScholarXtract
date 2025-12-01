// src/components/BulkUploadPanel.jsx
import { useEffect, useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  Trash2,
  Loader2,
  Play,
  Download,
  ChevronDown,
} from "lucide-react";
import { clsx } from "clsx";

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
}) => {
  const isStartDisabled = !batchJobs.length || isBatchRunning;
  const startLabel = isBatchRunning ? "Running…" : "Start";

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
      <button
        type="button"
        onClick={onStartBatch}
        disabled={isStartDisabled}
        className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2 text-sm font-bold uppercase tracking-[0.2em] text-black shadow-lg transition-all hover:shadow-xl hover:shadow-white/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
      >
        {isBatchRunning ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{startLabel}</span>
          </>
        ) : (
          <>
            <Play className="h-4 w-4" />
            <span>{startLabel}</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={onDownloadBatch}
        disabled={!batchDownloadReady}
        className="group inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/60 bg-emerald-500/15 px-5 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200 transition-all hover:bg-emerald-500/25 hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-emerald-500/15"
      >
        <Download className="h-4 w-4" />
        <span>Export</span>
      </button>
    </div>
  );
};

const BulkUploadPanel = ({
  scrapeModeLabel,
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
  const tableContainerRef = useRef(null);
  const [isBrowseDisabled, setIsBrowseDisabled] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsBrowseDisabled(true);
      onSelectFile(file);
      event.target.value = "";
      setTimeout(() => {
        setIsBrowseDisabled(false);
      }, 5000);
    }
  };

  const hasJobs = batchJobs.length > 0;
  // Header behavior:
  // - No jobs: show upload header + Browse / Clear.
  // - Jobs running or queued: show Actions (Start / Export).
  // - Jobs finished and download ready: switch back to upload header so user can start a new batch.
  const showUploadHeader =
    !hasJobs || (!isBatchRunning && batchDownloadReady);
  const overallProgress = hasJobs
    ? Math.round((completedJobs / batchJobs.length) * 100)
    : 0;

  useEffect(() => {
    if (!tableContainerRef.current || !runningJob) return;
    const row = tableContainerRef.current.querySelector(
      `[data-job-id="${runningJob.id}"]`
    );
    if (row) {
      row.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [runningJob]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 shadow-inner-card backdrop-blur-xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">
            Bulk mode
          </p>
          <h3 className="text-lg sm:text-xl font-semibold text-white mt-1">
            {showUploadHeader
              ? "Upload an Excel file of Scholar links"
              : "Actions"}
          </h3>
        </div>
        {showUploadHeader ? (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isBrowseDisabled || isBatchRunning}
              className="inline-flex items-center gap-2 rounded-2xl border border-dashed border-white/25 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 transition-colors disabled:opacity-60 disabled:cursor-wait"
            >
              <Upload className="h-4 w-4" />
              <label className="cursor-pointer">
                Browse file
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>
            </button>
            <button
              type="button"
              onClick={onResetBatch}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70 hover:text-white hover:border-white/40 transition disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isBatchRunning || (!batchJobs.length && !uploadError)}
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>
          </div>
        ) : (
          <ActionButtons
            isBatchRunning={isBatchRunning}
            batchJobs={batchJobs}
            batchDownloadReady={batchDownloadReady}
            onStartBatch={onStartBatch}
            onDownloadBatch={onDownloadBatch}
          />
        )}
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
            <div className="space-y-1">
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
              <div className="mt-1">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/40 mb-1">
                  <span>Loading progress</span>
                  <span>{overallProgress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              ref={tableContainerRef}
              className="max-h-72 overflow-y-auto rounded-xl border border-white/10"
            >
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-xl border-b border-white/10 text-left uppercase text-[10px] tracking-[0.25em] text-white/70 font-semibold">
                  <tr>
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Profile URL</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-center">Records</th>
                  </tr>
                </thead>
                <tbody>
                  {batchJobs.map((job, index) => (
                    <tr
                      key={job.id}
                      data-job-id={job.id}
                      className="border-t border-white/5 text-white/80"
                    >
                      <td className="px-3 py-2 text-white/60">{index + 1}</td>
                      <td className="px-3 py-2 break-all">
                        <p
                          className={clsx(
                            "font-semibold",
                            job.status === "success"
                              ? "text-white"
                              : "text-emerald-200/90 italic"
                          )}
                        >
                          {job.profileName || "—"}
                        </p>
                        <p className="text-[12px] text-white/60">{job.url}</p>
                        {job.error && (
                          <p className="text-[12px] text-rose-200 mt-1">
                            {job.error}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={clsx(
                            "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition",
                            statusStyles[job.status]
                          )}
                        >
                          {job.status === "running" && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          {job.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center font-semibold">
                        {job.records ? `${job.records} fetched` : "—"}
                      </td>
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
