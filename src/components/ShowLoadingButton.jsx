// src/components/BulkModePage/ShowLoadingButton.jsx
export const ShowLoadingButton = ({ onClick, isVisible }) => {
    if (!isVisible) return null;
  
    return (
      <button
        type="button"
        onClick={onClick}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80 hover:bg-black hover:text-white transition-colors animate-pulse"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Show loading panel
      </button>
    );
  };