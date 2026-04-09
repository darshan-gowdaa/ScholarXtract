// src/components/Hero.jsx
import { useEffect } from "react";
import { motion as Motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const Hero = ({ activeView, onChangeView, onReady }) => {
  const modes = [
    {
      key: "single",
      title: "Single Scholar Fetch",
      subtitle: "Run targeted pulls",
    },
    {
      key: "bulk",
      title: "Bulk Queue Mode",
      subtitle: "Excel-driven batches",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.15,
      },
    },
  };

  const badgeHover = {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(255, 255, 255, 0.4)",
    boxShadow: "0 0 15px rgba(255,255,255,0.2)",
    transition: { duration: 0.3 },
  };

  // Notify parent once the hero has mounted so it can reveal the rest of the UI.
  useEffect(() => {
    if (onReady) onReady();
  }, [onReady]);

  return (
    <section className="relative text-center px-4 sm:px-6 pt-0 pb-0 overflow-hidden">
      <Motion.div
        className="absolute inset-0 -z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent-rose/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent-sky/20 rounded-full blur-3xl" />
      </Motion.div>

      <Motion.div
        className="flex flex-wrap items-center justify-center gap-3 mx-auto max-w-2xl pt-1 pb-2"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Motion.a
          href="https://github.com/darshan-gowdaa"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm text-white/80 shadow-[0_0_10px_rgba(255,255,255,0.05)]"
          whileHover={badgeHover}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.285 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </Motion.a>
        <Motion.a
          href="https://github.com/darshan-gowdaa"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer group flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm px-5 py-2 text-sm font-medium tracking-wide text-white/80 transition-all shadow-[0_0_10px_rgba(255,255,255,0.05)]"
          whileHover={badgeHover}
        >
          <span className="font-mono text-base">darshan-gowdaa</span>
          <ArrowUpRight className="h-4 w-4 text-white/60 transition-colors duration-300 group-hover:text-white" />
        </Motion.a>
      </Motion.div>

      <Motion.h1
        className="mt-2 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold leading-tight text-white px-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.3,
          duration: 0.8,
          ease: "easeOut",
        }}
      >
        Pull titles, authors, years & citations
        <Motion.span
          className="block mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          automatically with{" "}
          <Motion.span
            className="relative inline-block text-transparent bg-linear-to-r from-accent-rose via-accent-sky to-accent-sun bg-clip-text"
            animate={{
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{
              backgroundSize: "200% 200%",
            }}
          >
            ScholarXtract
            <Motion.span
              className="absolute -bottom-1 left-0 w-full h-0.5 bg-linear-to-r from-accent-rose via-accent-sky to-accent-sun"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.8, ease: "easeInOut" }}
            />
          </Motion.span>
        </Motion.span>
      </Motion.h1>

      <Motion.div
        className="mt-6 flex justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        <Motion.div
          layout
          className="inline-flex flex-col sm:flex-row rounded-3xl border border-white/20 bg-white/5 p-1 backdrop-blur-sm shadow-[0_0_15px_rgba(255,255,255,0.08)]"
        >
          {modes.map((mode) => {
            const isActive = activeView === mode.key;
            return (
              <Motion.button
                key={mode.key}
                type="button"
                onClick={() => onChangeView(mode.key)}
                className="relative flex flex-col items-start rounded-2xl px-5 py-3 text-left overflow-hidden"
              >
                <Motion.span
                  className="relative z-10 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.35em]"
                  animate={{ color: isActive ? "#ffffff" : "rgba(255,255,255,0.6)" }}
                >
                  {mode.title}
                </Motion.span>
                <Motion.span
                  className="relative z-10 mt-1 text-[10px] sm:text-[11px] tracking-[0.2em]"
                  animate={{ color: isActive ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.45)" }}
                >
                  {mode.subtitle}
                </Motion.span>
                {isActive && (
                  <Motion.span
                    layoutId="modeHighlight"
                    className="absolute inset-0 -z-10 rounded-2xl border border-white/35 bg-white/10"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Motion.button>
            );
          })}
        </Motion.div>
      </Motion.div>

      {/* Faster, brighter sparkles */}
      {Array.from({ length: 8 }).map((_, index) => (
        <Motion.div
          key={`spark-${index}`}
          className="absolute w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.9)]"
          initial={{ opacity: 0, scale: 0.5, y: 0, x: 0 }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1.2, 0.5],
            y: [0, -25, -5],
            x: [0, index % 2 === 0 ? 10 : -10, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: index * 0.3,
            ease: "easeInOut",
          }}
          style={{
            left: `${15 + index * 9}%`,
            top: `${60 + (index % 3) * 8}%`,
          }}
        />
      ))}
    </section>
  );
};

export default Hero;
