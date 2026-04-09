import React, { useState, useEffect, useRef } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Save, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { baseToastConfig } from "../../constants/appConstants.js";

const STORAGE_KEY = "scholarxtract.customCsvSources";

const deriveNameFromUrl = (url) => {
  if (!url) return "Custom CSV";
  try {
    const parsed = new URL(url);
    const pathSegments = parsed.pathname.split("/").filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1] || parsed.hostname;
    return decodeURIComponent(lastSegment)
      .replace(/[-_]/g, " ")
      .trim();
  } catch {
    return url.trim() || "Custom CSV";
  }
};

const CustomCsvManager = ({ onSelectCsv, onSourcesChange }) => {
  const [customCsvSources, setCustomCsvSources] = useState([]);
  const [newCsvName, setNewCsvName] = useState("");
  const [newCsvUrl, setNewCsvUrl] = useState("");
  const [editingSource, setEditingSource] = useState(null);
  const newNameInputRef = useRef(null);
  const newUrlInputRef = useRef(null);
  const editingNameInputRef = useRef(null);
  const editingUrlInputRef = useRef(null);

  const isValidGoogleCsvLink = (rawUrl) => {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return false;
    }

    const hostOk =
      parsed.hostname.includes("docs.google.com") &&
      parsed.pathname.includes("/spreadsheets/");
    const isPub = parsed.pathname.includes("/pub");
    const hasCsvOutput =
      parsed.searchParams.get("output") === "csv" ||
      parsed.href.includes("/pub?output=csv");

    return hostOk && isPub && hasCsvOutput;
  };

  useEffect(() => {
    try {
      const storedSources = localStorage.getItem(STORAGE_KEY);
      if (!storedSources) return;
      const parsed = JSON.parse(storedSources);
      if (!Array.isArray(parsed)) return;
      if (parsed.length === 0) return;

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCustomCsvSources((prev) => (prev.length ? prev : parsed));
    } catch (error) {
      console.error(
        "[CustomCsvManager] Failed to parse custom CSV sources from localStorage",
        error
      );
    }
  }, []);

  const persistSources = (sources) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sources));
    } catch (error) {
      console.error(
        "[CustomCsvManager] Failed to persist custom CSV sources to localStorage",
        error
      );
    }
    setCustomCsvSources(sources);
    if (typeof onSourcesChange === "function") {
      onSourcesChange(sources);
    }
  };

  const handleAddSource = () => {
    const trimmedUrl = newCsvUrl.trim();
    const trimmedName = newCsvName.trim();

    if (!trimmedUrl) {
      return;
    }

    if (!isValidGoogleCsvLink(trimmedUrl)) {
      try {
        toast.error(
          "Please enter a published Google Sheets CSV link (docs.google.com/spreadsheets/.../pub?output=csv).",
          {
            ...baseToastConfig,
          }
        );
      } catch {
        /* ignore toast errors */
      }
      return;
    }

    const name = trimmedName || deriveNameFromUrl(trimmedUrl);

    const newSource = {
      id: crypto.randomUUID(),
      name,
      url: trimmedUrl,
      createdAt: Date.now(),
    };

    persistSources([...customCsvSources, newSource]);
    setNewCsvName("");
    setNewCsvUrl("");
  };

  const handleDeleteSource = (id) => {
    persistSources(customCsvSources.filter((source) => source.id !== id));
  };

  const handleUpdateSource = () => {
    if (
      editingSource &&
      editingSource.name.trim() &&
      editingSource.url.trim()
    ) {
      if (!isValidGoogleCsvLink(editingSource.url.trim())) {
        try {
          toast.error(
            "Please enter a published Google Sheets CSV link (docs.google.com/spreadsheets/.../pub?output=csv).",
            {
              ...baseToastConfig,
            }
          );
        } catch {
          /* ignore toast errors */
        }
        return;
      }

      const next = customCsvSources.map((source) =>
        source.id === editingSource.id ? { ...editingSource } : source
      );
      persistSources(next);
      setEditingSource(null);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">
          Edit CSV Sources
        </p>
      </div>

      <div className="rounded-2xl border border-white/12 bg-gradient-to-br from-slate-900/60 via-slate-900/40 to-slate-950/70 backdrop-blur-xl shadow-inner-card overflow-hidden">
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-white/5 backdrop-blur-xl border-b border-white/10 text-[10px] uppercase tracking-[0.2em] text-white/60">
              <tr>
                <th className="px-3 py-2 font-medium w-10">#</th>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">URL</th>
                <th className="px-3 py-2 font-medium text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customCsvSources.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-4 text-center text-[11px] text-white/50"
                  >
                    No custom CSV sources yet. Add one below to get started.
                  </td>
                </tr>
              )}
              <AnimatePresence initial={false}>
                {customCsvSources.map((source, index) => {
                  const isEditing =
                    editingSource && editingSource.id === source.id;

                  return (
                    <Motion.tr
                      key={source.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        backgroundColor: isEditing
                          ? "rgba(15,23,42,0.6)"
                          : "rgba(0,0,0,0)",
                      }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="border-t border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-3 py-2 text-white/60 align-top">
                        {index + 1}
                      </td>
                      <td className="px-3 py-2 align-top">
                        <AnimatePresence initial={false} mode="wait">
                          {isEditing ? (
                            <Motion.input
                              key="name-input"
                              type="text"
                              value={editingSource.name}
                              onChange={(e) =>
                                setEditingSource({
                                  ...editingSource,
                                  name: e.target.value,
                                })
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  editingUrlInputRef.current?.focus();
                                }
                              }}
                              ref={editingNameInputRef}
                              placeholder="Name"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="w-full bg-slate-950/70 text-white text-xs rounded-lg px-2 py-1 border border-white/15 focus:outline-none focus:ring-0 focus:border-emerald-400/70"
                            />
                          ) : (
                            <Motion.button
                              key="name-button"
                              type="button"
                              onClick={() => onSelectCsv?.(source)}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="w-full text-left text-xs text-white/90 hover:text-white line-clamp-2"
                            >
                              {source.name}
                            </Motion.button>
                          )}
                        </AnimatePresence>
                      </td>
                      <td className="px-3 py-2 align-top">
                        <AnimatePresence initial={false} mode="wait">
                          {isEditing ? (
                            <Motion.input
                              key="url-input"
                              type="text"
                              value={editingSource.url}
                              onChange={(e) =>
                                setEditingSource({
                                  ...editingSource,
                                  url: e.target.value,
                                })
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  handleUpdateSource();
                                }
                              }}
                              ref={editingUrlInputRef}
                              placeholder="CSV URL"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="w-full bg-slate-950/70 text-white text-[11px] rounded-lg px-2 py-1 border border-white/15 focus:outline-none focus:ring-0 focus:border-emerald-400/70"
                            />
                          ) : (
                            <Motion.p
                              key="url-display"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="text-[11px] text-white/60 break-all line-clamp-2"
                            >
                              {source.url}
                            </Motion.p>
                          )}
                        </AnimatePresence>
                      </td>
                      <td className="px-3 py-2 align-top">
                        <div className="flex justify-end gap-1.5">
                          <AnimatePresence initial={false} mode="popLayout">
                            {isEditing ? (
                              <>
                                <Motion.button
                                  key="save-btn"
                                  type="button"
                                  onClick={handleUpdateSource}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  transition={{ duration: 0.16 }}
                                  className="inline-flex items-center justify-center rounded-full border border-emerald-400/70 bg-emerald-500/20 p-1.5 text-emerald-100 hover:bg-emerald-500/30 hover:border-emerald-300 transition-colors"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </Motion.button>
                                <Motion.button
                                  key="cancel-btn"
                                  type="button"
                                  onClick={() => setEditingSource(null)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  transition={{ duration: 0.16 }}
                                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                </Motion.button>
                              </>
                            ) : (
                              <>
                                <Motion.button
                                  key="edit-btn"
                                  type="button"
                                  onClick={() => setEditingSource(source)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  transition={{ duration: 0.16 }}
                                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Motion.button>
                                <Motion.button
                                  key="delete-btn"
                                  type="button"
                                  onClick={() => handleDeleteSource(source.id)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  transition={{ duration: 0.16 }}
                                  className="inline-flex items-center justify-center rounded-full border border-rose-400/70 bg-rose-500/20 p-1.5 text-rose-50 hover:bg-rose-500/30 hover:border-rose-300 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Motion.button>
                              </>
                            )}
                          </AnimatePresence>
                        </div>
                      </td>
                    </Motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/10 bg-black/20 px-3 py-2.5 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Add new source
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              value={newCsvName}
              onChange={(e) => setNewCsvName(e.target.value)}
              placeholder="Optional title"
              ref={newNameInputRef}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  newUrlInputRef.current?.focus();
                }
              }}
              className="w-full sm:flex-1 bg-slate-950/70 text-white text-xs rounded-full px-3 py-1.5 border border-white/15 focus:outline-none focus:ring-0 focus:border-emerald-400/70"
            />
            <input
              type="text"
              value={newCsvUrl}
              onChange={(e) => setNewCsvUrl(e.target.value)}
              placeholder="CSV URL"
              ref={newUrlInputRef}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddSource();
                }
              }}
              className="w-full sm:flex-1 bg-slate-950/70 text-white text-xs rounded-full px-3 py-1.5 border border-white/15 focus:outline-none focus:ring-0 focus:border-emerald-400/70"
            />
            <button
              type="button"
              onClick={handleAddSource}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-emerald-400/70 bg-emerald-500/20 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-emerald-50 hover:bg-emerald-500/30 hover:border-emerald-300 transition-colors"
            >
              Add CSV
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomCsvManager;
