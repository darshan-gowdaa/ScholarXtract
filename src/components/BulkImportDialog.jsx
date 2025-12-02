// src/components/BulkImportDialog.jsx
import { useEffect, useRef, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Upload, X, FileSpreadsheet, Loader2, Pencil } from "lucide-react";
import CustomCsvManager from "./CustomCsvManager.jsx";

const BulkImportDialog = ({
  isOpen,
  onClose,
  csvSources = [],
  onImportFile,
  onImportCsvSource,
  isImporting = false,
  // errorMessage is accepted but errors are surfaced via toasts, not inline.
  errorMessage, // eslint-disable-line no-unused-vars
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isPreparingBrowse, setIsPreparingBrowse] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [activeSourceId, setActiveSourceId] = useState(null);
  const [isCustomLoading, setIsCustomLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleFileSelection = (files) => {
    if (!files?.length || !onImportFile) return;
    const accepted = Array.from(files).find((file) =>
      /\.(xlsx|xls|csv)$/i.test(file.name)
    );
    if (accepted) {
      onImportFile(accepted);
    }
  };

  const handleDrop = (event) => {
    if (isPreparingBrowse || isImporting) return;
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    handleFileSelection(event.dataTransfer?.files);
  };

  const handleDragOver = (event) => {
    if (isPreparingBrowse || isImporting) return;
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleBrowseClick = () => {
    if (!fileInputRef.current || isPreparingBrowse || isImporting) return;
    // Start the loading animation immediately so the user sees feedback,
    // but trigger the native file dialog right away to respect browser
    // interaction requirements.
    setIsPreparingBrowse(true);
    fileInputRef.current.click();
    setTimeout(() => {
      setIsPreparingBrowse(false);
    }, 3000);
  };

  const isBusy = isImporting || isPreparingBrowse || Boolean(activeSourceId);

  const [storedCustomSources, setStoredCustomSources] = useState([]);

  useEffect(() => {
    // Load custom CSV sources from localStorage so they are visible as "Available Spreadsheets".
    if (!isOpen) return;
    try {
      const raw = localStorage.getItem("scholarxtract.customCsvSources");
      if (!raw) {
        setStoredCustomSources([]);
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setStoredCustomSources(parsed);
      } else {
        setStoredCustomSources([]);
      }
    } catch {
      setStoredCustomSources([]);
    }
  }, [isOpen]);

  const handleSelectSource = async (source, { isCustom = false } = {}) => {
    if (!source || !onImportCsvSource || isBusy) return;
    setActiveSourceId(source.id || source.url || "source");
  if (isCustom) {
    setIsCustomLoading(true);
  }
    try {
      await onImportCsvSource(source);
    } finally {
      setActiveSourceId(null);
    if (isCustom) {
      setIsCustomLoading(false);
    }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <Motion.div
            role="dialog"
            aria-modal="true"
            className={`relative w-full max-w-3xl rounded-[30px] border border-sky-200/30 bg-gradient-to-br from-sky-500/14 via-slate-900/70 to-slate-950/82 shadow-[0_22px_70px_rgba(15,23,42,0.95)] p-5 sm:p-8 backdrop-blur-[28px] ${
              isPreparingBrowse ? "blur-[1px]" : ""
            }`}
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {isCustomLoading && (
              <Motion.div
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-[18px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="inline-flex flex-col items-center gap-3 rounded-2xl border border-white/20 bg-slate-900/60 px-5 py-4 shadow-[0_18px_50px_rgba(15,23,42,0.95)]">
                  <Loader2 className="h-6 w-6 animate-spin text-emerald-200" />
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">
                    Loading spreadsheet…
                  </p>
                </div>
              </Motion.div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                Import Data Source
              </h2>
              <p className="mt-1 text-xs text-white/60">
                Choose one of your department sheets or upload an Excel/CSV file from your device.
              </p>
            </div>

            <div className="space-y-5">
              {/* Available Spreadsheets (predefined + custom) */}
              <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">
                      Google Spreadsheets ∘ Custom
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCustomModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 hover:border-white/40 hover:bg-white/20 transition-colors"
                    >
                      <AnimatePresence initial={false} mode="wait">
                        {!isCustomModalOpen ? (
                          <Motion.span
                            key="edit-icon"
                            initial={{ opacity: 0, rotate: -45 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 45 }}
                            transition={{ duration: 0.18 }}
                            className="inline-flex"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Motion.span>
                        ) : (
                          <Motion.span
                            key="close-icon"
                            initial={{ opacity: 0, rotate: -45 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 45 }}
                            transition={{ duration: 0.18 }}
                            className="inline-flex"
                          >
                            <X className="h-3.5 w-3.5" />
                          </Motion.span>
                        )}
                      </AnimatePresence>
                      <span>Edit CSVs</span>
                    </button>
                  </div>

                  <div className="mt-1 max-h-64 md:max-h-72 overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {csvSources.map((source) => (
                        <button
                          key={source.id}
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSelectSource(source, { isCustom: false })}
                          className="group flex items-center gap-3 rounded-2xl border border-white/12 bg-gradient-to-br from-emerald-500/18 via-emerald-500/8 to-emerald-400/5 px-3.5 py-2.5 text-xs font-medium text-emerald-50 shadow-[0_0_14px_rgba(16,185,129,0.35)] hover:border-emerald-300/80 hover:bg-emerald-500/25 hover:shadow-[0_0_22px_rgba(16,185,129,0.55)] transition-colors disabled:opacity-60 disabled:shadow-none"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-300/40 shadow-[0_0_12px_rgba(16,185,129,0.7)]">
                            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-100" />
                          </div>
                          <div className="flex-1 text-left">
                            <p className="truncate text-[11px] font-semibold text-emerald-50">
                              {source.label}
                            </p>
                            <p className="text-[10px] text-emerald-100/70">
                              Google Sheets · CSV
                            </p>
                          </div>
                          {activeSourceId === source.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-100/80" />
                          )}
                        </button>
                      ))}

                      {storedCustomSources.map((source) => (
                        <button
                          key={source.id}
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSelectSource(source, { isCustom: true })}
                          className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-900/40 to-slate-950/80 px-3.5 py-2.5 text-xs font-medium text-white/85 shadow-[0_0_14px_rgba(15,23,42,0.7)] hover:border-white/40 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-60 disabled:shadow-none"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 border border-white/20 shadow-[0_0_8px_rgba(255,255,255,0.15)]">
                            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-200" />
                          </div>
                          <div className="flex-1 text-left">
                            <p className="truncate text-[11px] font-semibold">
                              {source.name}
                            </p>
                            <p className="text-[10px] text-white/60 line-clamp-1">
                              Custom CSV · {source.url}
                            </p>
                          </div>
                          {activeSourceId === source.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-100/80" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              {activeSourceId && (
                <Motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-50 flex items-center gap-2"
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Loading selected spreadsheet…</span>
                </Motion.div>
              )}

              {/* Upload from device */}
              <section>
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55 mb-2">
                  Upload from device
                </p>
                <div
                  className={`relative flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-7 sm:px-6 sm:py-8 text-center transition-colors ${
                    isDragging
                      ? "border-emerald-400 bg-emerald-500/10"
                      : "border-white/25 bg-white/5 hover:bg-white/8"
                  }`}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload className="h-7 w-7 text-white/60 mb-3" />
                  <p className="text-sm text-white/80">
                    Drag and drop an Excel / CSV file here
                  </p>
                  <p className="mt-1 text-[11px] text-white/45">
                    Supports .xlsx, .xls and .csv — including Google Drive and other cloud files selected via your system file dialog.
                  </p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleBrowseClick}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-white/90 hover:bg-white/20 transition-colors disabled:opacity-60"
                  >
                    {isPreparingBrowse && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{isPreparingBrowse ? "Preparing..." : "Import"}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    className="sr-only"
                    onChange={(event) => handleFileSelection(event.target.files)}
                  />
                </div>
              </section>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            </div>
          </Motion.div>

          {/* Custom CSV editor popup */}
          <AnimatePresence>
            {isCustomModalOpen && (
              <Motion.div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[30px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCustomModalOpen(false)}
              >
                <Motion.div
                  role="dialog"
                  aria-modal="true"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative w-full max-w-4xl mx-4 rounded-[30px] border border-sky-200/30 bg-gradient-to-br from-sky-500/16 via-slate-900/75 to-slate-950/88 shadow-[0_24px_80px_rgba(15,23,42,0.98)] backdrop-blur-[32px] p-5 sm:p-7 flex flex-col gap-4"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.25em] text-white/55">
                        Bulk mode
                      </p>
                      <h3 className="mt-1 text-base sm:text-lg font-semibold text-white">
                        Edit CSV Sources
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCustomModalOpen(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="max-h-[65vh] overflow-y-auto pr-1">
                    <CustomCsvManager
                      onSelectCsv={() => {}}
                      onSourcesChange={setStoredCustomSources}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setIsCustomModalOpen(false)}
                      className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 hover:bg-white/15 hover:border-white/40 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCustomModalOpen(false)}
                      className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-white/10 bg-black/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70 hover:bg-black/60 hover:text-white hover:border-white/30 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </Motion.div>
              </Motion.div>
            )}
          </AnimatePresence>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default BulkImportDialog;
