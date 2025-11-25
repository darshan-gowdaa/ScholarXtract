// src/components/StatCard.jsx
import {
  motion as Motion,
  useMotionValue,
  useTransform,
  animate,
  useInView
} from "framer-motion";
import { useEffect, useRef } from "react";
import clsx from "clsx";

const accentMap = {
  base: {
    bg: "from-white/5 via-white/0 to-white/5",
    border: "group-hover:border-white/20",
    shadow: "shadow-white/5",
    glow: "bg-white/5"
  },
  sun: {
    bg: "from-accent-sun/20 via-transparent to-accent-sun/5",
    border: "group-hover:border-accent-sun/30",
    shadow: "shadow-accent-sun/20",
    glow: "bg-accent-sun/20"
  },
  sky: {
    bg: "from-accent-sky/20 via-transparent to-accent-sky/5",
    border: "group-hover:border-accent-sky/30",
    shadow: "shadow-accent-sky/20",
    glow: "bg-accent-sky/20"
  },
};

const RollingNumber = ({ value, title }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  // Years don't need commas, counts do.
  const isYear = title?.toLowerCase().includes('year');

  useEffect(() => {
    if (inView && typeof value === "number") {
      const controls = animate(count, value, {
        duration: 3,
        ease: "circOut",
      });
      return controls.stop;
    }
  }, [inView, value, count]);

  useEffect(() => {
    return rounded.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = isYear
          ? String(latest)
          : new Intl.NumberFormat("en-US").format(latest);
      }
    });
  }, [rounded, isYear]);

  if (typeof value !== "number") return <span>{value ?? "—"}</span>;

  return <span ref={ref} />;
};

const StatCard = ({ title, value, accent = "base" }) => {
  const styles = accentMap[accent] ?? accentMap.base;

  return (
    <Motion.article
      className={clsx(
        "group relative overflow-hidden",
        "rounded-2xl sm:rounded-3xl border border-white/10",
        "bg-linear-to-br backdrop-blur-xl p-4 sm:p-6",
        "transition-colors duration-500 ease-out",
        styles.bg,
        styles.border
      )}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{
        boxShadow: "0 0 40px -10px rgba(255,255,255,0.1)"
      }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div
        className={clsx(
          "absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl transition-opacity duration-700",
          "opacity-0 group-hover:opacity-100",
          styles.glow
        )}
      />

      <div className="relative z-10">
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-white/50 transition-colors duration-300 group-hover:text-white/70">
          {title}
        </p>
        <p className="mt-2 sm:mt-4 text-2xl sm:text-4xl font-semibold text-white tabular-nums">
          <RollingNumber value={value} title={title} />
        </p>
      </div>
      
      <div className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/5 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
    </Motion.article>
  );
};

export default StatCard;
