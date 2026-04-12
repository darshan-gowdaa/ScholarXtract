import React, { useState, useRef, useEffect } from "react";
import { Download, FileSpreadsheet, FileText, File, Loader2 } from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { baseToastConfig } from "../../constants/appConstants.js";

export const ExportMenu = ({ onExport, disabled, buttonText = "Export", className = "", iconSize = "h-4 w-4", buttonClass = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleExport = (format) => {
    setIsExporting(true);
    setIsOpen(false);
    setTimeout(async () => {
      try {
        await onExport(format);
      } catch (error) {
        console.error("[Export Error]", error);
        toast.error(
          "Export failed. Please check your data or try another format. If the issue persists, please contact your administrator for assistance.",
          baseToastConfig
        );
      } finally {
        setIsExporting(false);
      }
    }, 50);
  };

  const defaultButtonClass = "w-full group inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/60 bg-emerald-500/15 px-5 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200 transition-all hover:bg-emerald-500/25 hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-emerald-500/15";

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <button
        type="button"
        disabled={disabled || isExporting}
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClass || defaultButtonClass}
      >
        {isExporting ? <Loader2 className={`animate-spin ${iconSize}`} aria-hidden="true" /> : <Download className={iconSize} aria-hidden="true" />}
        <span className="hidden sm:inline">{isExporting ? "Busy..." : buttonText}</span>
        <span className="sm:hidden">{isExporting ? "..." : "Export"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-white/10 bg-zinc-900 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden"
          >
            <div className="py-1">
              <button
                onClick={() => handleExport('xlsx')}
                className="w-full group flex items-center px-4 py-2 text-sm text-white/80 hover:bg-emerald-500/20 hover:text-emerald-200 transition-colors"
                role="menuitem"
              >
                <FileSpreadsheet className="mr-3 h-4 w-4 text-emerald-400/70 group-hover:text-emerald-400" />
                Excel (.xlsx)
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="w-full group flex items-center px-4 py-2 text-sm text-white/80 hover:bg-sky-500/20 hover:text-sky-200 transition-colors"
                role="menuitem"
              >
                <FileText className="mr-3 h-4 w-4 text-sky-400/70 group-hover:text-sky-400" />
                CSV (.csv) 
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="w-full group flex items-center px-4 py-2 text-sm text-white/80 hover:bg-rose-500/20 hover:text-rose-200 transition-colors"
                role="menuitem"
              >
                <File className="mr-3 h-4 w-4 text-rose-400/70 group-hover:text-rose-400" />
                PDF (.pdf)
              </button>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExportMenu;
