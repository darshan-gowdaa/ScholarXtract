// src/components/organisms/CustomCsvManager.jsx
import { useState, useRef } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Save, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { baseToastConfig } from "../../constants/appConstants.js";
import { useCustomCsvSources, deriveNameFromUrl, isValidGoogleCsvLink } from "../../hooks/useCustomCsvSources.js";

const CustomCsvManager = ({ onSelectCsv, onSourcesChange }) => {
  const { sources: customCsvSources, persistSources } = useCustomCsvSources(onSourcesChange);
  const [newCsvName, setNewCsvName] = useState("");
  const [newCsvUrl, setNewCsvUrl] = useState("");
  const [editingSource, setEditingSource] = useState(null);
  
  const newNameInputRef = useRef(null);
  const newUrlInputRef = useRef(null);
  const editingNameInputRef = useRef(null);
  const editingUrlInputRef = useRef(null);

  const handleAddSource = () => {
    const trimmedUrl = newCsvUrl.trim();
    const trimmedName = newCsvName.trim();

    if (!trimmedUrl) return;

    if (!isValidGoogleCsvLink(trimmedUrl)) {
      try {
        toast.error(
          "Please enter a published Google Sheets CSV link (docs.google.com/spreadsheets/.../pub?output=csv).",
          { ...baseToastConfig }
        );
      } catch {
        // ignore toast styling errs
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
    if (editingSource?.name.trim() && editingSource?.url.trim()) {
      if (!isValidGoogleCsvLink(editingSource.url.trim())) {
        try {
          toast.error(
            "Please enter a published Google Sheets CSV link.",
            { ...baseToastConfig }
          );
        } catch {
          // err sink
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
      <div className="flex items-center justify-between min-h-[44px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">
          Edit CSV Sources
        </p>
      </div>

      <div className="rounded-2xl border border-white/12 bg-gradient-to-br from-slate-900/60 via-slate-900/40 to-slate-950/70 backdrop-blur-xl shadow-inner-card overflow-hidden w-full">
        <div className="max-h-64 overflow-y-auto overflow-x-auto hide-scrollbar w-full">
          <table className="w-full text-xs text-left border-collapse min-w-[400px]">
             {/* Note: added min-w for better mobile scroll, combined with overflow-y-auto parent */}
            <thead className="sticky top-0 z-10 bg-white/5 backdrop-blur-xl border-b border-white/10 text-[10px] uppercase tracking-[0.2em] text-white/60">
              <tr>
                <th className="px-3 py-3 font-medium w-10">#</th>
                <th className="px-3 py-3 font-medium">Name</th>
                <th className="px-3 py-3 font-medium">URL</th>
                <th className="px-3 py-3 font-medium text-right w-28">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customCsvSources.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[12px] text-white/50">
                    No custom CSV sources yet. Add one below to get started.
                  </td>
                </tr>
              )}
              <AnimatePresence initial={false}>
                {customCsvSources.map((source, index) => {
                  const isEditing = editingSource && editingSource.id === source.id;
                  return (
                    <Motion.tr
                      key={source.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0, backgroundColor: isEditing ? "rgba(15,23,42,0.6)" : "rgba(0,0,0,0)" }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="border-t border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-3 py-3 text-white/60 align-top">{index + 1}</td>
                      <td className="px-3 py-3 align-top min-w-[120px]">
                        <AnimatePresence initial={false} mode="wait">
                          {isEditing ? (
                            <Motion.input
                              key="name-input"
                              type="text"
                              value={editingSource.name}
                              onChange={(e) => setEditingSource({ ...editingSource, name: e.target.value })}
                              onKeyDown={(e) => e.key === "Enter" && editingUrlInputRef.current?.focus()}
                              ref={editingNameInputRef}
                              placeholder="Name"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full bg-slate-950/70 text-white min-h-[44px] text-xs rounded-lg px-3 py-2 border border-white/15 focus:outline-none focus:border-emerald-400/70"
                            />
                          ) : (
                            <Motion.button
                              key="name-button"
                              type="button"
                              onClick={() => onSelectCsv?.(source)}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full text-left text-sm text-white/90 hover:text-white line-clamp-2 min-h-[44px] py-2 cursor-pointer"
                            >
                              {source.name}
                            </Motion.button>
                          )}
                        </AnimatePresence>
                      </td>
                      <td className="px-3 py-3 align-top min-w-[180px]">
                        <AnimatePresence initial={false} mode="wait">
                          {isEditing ? (
                            <Motion.input
                              key="url-input"
                              type="text"
                              value={editingSource.url}
                              onChange={(e) => setEditingSource({ ...editingSource, url: e.target.value })}
                              onKeyDown={(e) => e.key === "Enter" && handleUpdateSource()}
                              ref={editingUrlInputRef}
                              placeholder="CSV URL"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="w-full bg-slate-950/70 text-white min-h-[44px] text-[12px] rounded-lg px-3 py-2 border border-white/15 focus:outline-none focus:border-emerald-400/70"
                            />
                          ) : (
                            <Motion.p
                              key="url-display"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="text-[12px] text-white/60 break-all line-clamp-2 py-2"
                            >
                              {source.url}
                            </Motion.p>
                          )}
                        </AnimatePresence>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <div className="flex justify-end gap-2">
                          <AnimatePresence initial={false} mode="popLayout">
                            {isEditing ? (
                              <>
                                <Motion.button
                                  key="save-btn"
                                  onClick={handleUpdateSource}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  className="inline-flex items-center justify-center rounded-full border border-emerald-400/70 bg-emerald-500/20 w-9 h-9 text-emerald-100 hover:bg-emerald-500/30 cursor-pointer"
                                >
                                  <Save className="w-4 h-4" />
                                </Motion.button>
                                <Motion.button
                                  key="cancel-btn"
                                  onClick={() => setEditingSource(null)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 w-9 h-9 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Motion.button>
                              </>
                            ) : (
                              <>
                                <Motion.button
                                  key="edit-btn"
                                  onClick={() => setEditingSource(source)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 w-9 h-9 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </Motion.button>
                                <Motion.button
                                  key="delete-btn"
                                  onClick={() => handleDeleteSource(source.id)}
                                  initial={{ opacity: 0, x: 4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -4 }}
                                  className="inline-flex items-center justify-center rounded-full border border-rose-400/70 bg-rose-500/20 w-9 h-9 text-rose-50 hover:bg-rose-500/30 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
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

        <div className="border-t border-white/10 bg-black/20 px-4 py-4 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            Add new source
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
            <input
              type="text"
              value={newCsvName}
              onChange={(e) => setNewCsvName(e.target.value)}
              placeholder="Optional title"
              ref={newNameInputRef}
              onKeyDown={(e) => e.key === "Enter" && newUrlInputRef.current?.focus()}
              className="w-full sm:w-1/3 bg-slate-950/70 text-white min-h-[44px] text-sm rounded-xl px-4 py-2 border border-white/15 focus:outline-none focus:border-emerald-400/70"
            />
            <input
              type="text"
              value={newCsvUrl}
              onChange={(e) => setNewCsvUrl(e.target.value)}
              placeholder="CSV URL"
              ref={newUrlInputRef}
              onKeyDown={(e) => e.key === "Enter" && handleAddSource()}
              className="w-full sm:flex-1 bg-slate-950/70 text-white min-h-[44px] text-sm rounded-xl px-4 py-2 border border-white/15 focus:outline-none focus:border-emerald-400/70"
            />
            <button
              type="button"
              onClick={handleAddSource}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-emerald-400/70 bg-emerald-500/20 px-6 min-h-[44px] text-[12px] font-semibold uppercase tracking-[0.25em] text-emerald-50 hover:bg-emerald-500/30 cursor-pointer transition-colors"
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
