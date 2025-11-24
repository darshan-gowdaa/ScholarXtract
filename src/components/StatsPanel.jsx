import { motion as Motion } from "framer-motion";
import StatCard from "./StatCard.jsx";

const StatsPanel = ({
  articlesLength,
  totalCitations,
  latestYear,
  scholarName,
}) => (
  <>
    <Motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid gap-4 md:grid-cols-3"
    >
      <StatCard title="Publications pulled" value={articlesLength} />
      <StatCard title="Total citations" value={totalCitations} accent="sun" />
      <StatCard title="Latest year" value={latestYear} accent="sky" />
    </Motion.section>

    {scholarName && (
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-[28px] border border-white/10 bg-white/5 p-6 text-left shadow-inner-card"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-white/60">
          Scholar
        </p>
        <h3 className="mt-2 text-3xl font-semibold text-white">{scholarName}</h3>
        <p className="mt-2 text-sm text-white/70">
          Snapshot includes {articlesLength} publications and {totalCitations} citations.
        </p>
      </Motion.div>
    )}
  </>
);

export default StatsPanel;


