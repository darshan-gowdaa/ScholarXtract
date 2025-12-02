// src/components/BulkModePage/ProfileSelector.jsx
import { useState, useRef, useEffect, useMemo } from "react";
import { motion as Motion } from "framer-motion";

export const ProfileSelector = ({ profiles, activeProfileId, onSelectProfile }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const menuRef = useRef(null);

  const filteredProfiles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return term ? profiles.filter(p => p.label.toLowerCase().includes(term)) : profiles;
  }, [profiles, searchTerm]);

  const currentLabel = activeProfileId === "all"
    ? "All profiles (combined)"
    : profiles.find(p => p.id === activeProfileId)?.label || "Select profile";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleSelect = (profileId) => {
    onSelectProfile(profileId);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full sm:max-w-sm" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className="flex w-full items-center justify-between rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-xs sm:text-sm font-semibold text-white/90 hover:border-white/40 hover:bg-white/20 transition"
      >
        <span className="truncate">{currentLabel}</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-white/60">Select profile</span>
      </button>

      {isOpen && (
        <Motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          className="absolute left-0 z-20 mt-2 w-full rounded-2xl border border-white/20 bg-black/90 shadow-glass"
        >
          <div className="px-3 pt-3 pb-2 border-b border-white/10">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search profile…"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-0 focus:border-white/40"
            />
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => handleSelect("all")}
              className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                activeProfileId === "all" ? "bg-white text-black" : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span>All profiles (combined)</span>
            </button>
            {filteredProfiles.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(p.id)}
                className={`flex w-full items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition ${
                  activeProfileId === p.id ? "bg-white text-black" : "text-white/80 hover:bg-white/10"
                }`}
              >
                <span className="truncate">{p.label}</span>
                <span className="ml-2 text-[10px] text-white/40">{p.totalRecords} records</span>
              </button>
            ))}
          </div>
        </Motion.div>
      )}
    </div>
  );
};