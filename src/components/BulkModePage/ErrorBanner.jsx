
// src/components/BulkModePage/ErrorBanner.jsx
import { motion as Motion } from "framer-motion";

export const ErrorBanner = ({ message }) => {
  if (!message || message.type !== "error") return null;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-rose-400/60 bg-rose-500/15 text-rose-50 px-4 py-3 text-sm"
    >
      {message.text}
    </Motion.div>
  );
};