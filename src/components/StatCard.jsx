import { motion as Motion } from "framer-motion";
import clsx from "clsx";

const accentMap = {
  base: "from-white/5 via-white/0 to-white/5",
  sun: "from-accent-sun/20 via-transparent to-accent-sun/10",
  sky: "from-accent-sky/20 via-transparent to-accent-sky/10",
};

const StatCard = ({ title, value, accent = "base" }) => {
  const displayValue =
    typeof value === "number" && Number.isFinite(value)
      ? new Intl.NumberFormat("en-US").format(value)
      : value ?? "—";

  return (
    <Motion.article
      className={clsx(
        "rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-br p-4 sm:p-6 shadow-inner-card backdrop-blur-xl",
        accentMap[accent] ?? accentMap.base
      )}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-white/50">
        {title}
      </p>
      <p className="mt-2 sm:mt-4 text-2xl sm:text-4xl font-semibold text-white">
        {displayValue}
      </p>
    </Motion.article>
  );
};

export default StatCard;
