// src/components/Hero.jsx
import { motion as Motion } from "framer-motion";
import { Github, ArrowUpRight, Rows3 } from "lucide-react";

const Hero = ({ onOpenBulkMode }) => {
  const features = [
    "Scholar to Excel",
    "Zero Manual Copy-Paste",
    "Stealth Scraping",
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

  const featureVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  const badgeHover = {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderColor: "rgba(255, 255, 255, 0.4)",
    boxShadow: "0 0 15px rgba(255,255,255,0.2)",
    transition: { duration: 0.3 },
  };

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
        className="flex flex-wrap items-center justify-center gap-2 mx-auto max-w-2xl"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {features.map((feature, index) => (
          <Motion.span
            key={index}
            variants={featureVariants}
            className="cursor-default inline-flex items-center rounded-full border border-white/15 bg-white/5 backdrop-blur-sm px-3 py-1.5 text-xs sm:text-sm font-medium tracking-wider text-white/80 transition-colors shadow-[0_0_10px_rgba(255,255,255,0.05)]"
            whileHover={badgeHover}
          >
            {feature}
          </Motion.span>
        ))}
      </Motion.div>

      <Motion.h1
        className="mt-4 sm:mt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold leading-tight text-white px-2"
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
        className="mt-6 flex flex-wrap items-center justify-center gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        <Motion.a
          href="https://github.com/darshan-gowdaa"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur-sm text-white/80 shadow-[0_0_10px_rgba(255,255,255,0.05)]"
          whileHover={badgeHover}
        >
          <Github className="h-5 w-5" />
        </Motion.a>

        <Motion.a
          href="https://github.com/darshan-gowdaa"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer group flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur-sm px-5 py-2 text-sm font-medium tracking-wide text-white/80 transition-all shadow-[0_0_10px_rgba(255,255,255,0.05)]"
          whileHover={badgeHover}
        >
          {/* Added font-mono here for code font style */}
          <span className="font-mono">darshan-gowdaa</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-white/50 transition-colors duration-300 group-hover:text-white" />
        </Motion.a>

        <Motion.button
          type="button"
          onClick={onOpenBulkMode}
          className="cursor-pointer group flex items-center gap-2 rounded-full border border-accent-sky/40 bg-accent-sky/10 backdrop-blur-sm px-5 py-2 text-sm font-semibold tracking-wide text-accent-sky-100 hover:bg-accent-sky/20 hover:text-white transition-all shadow-[0_0_12px_rgba(56,189,248,0.25)]"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Rows3 className="h-4 w-4" />
          Bulk Excel mode
        </Motion.button>
      </Motion.div>

      {/* Static sparkles: avoid random calls in render to keep React pure. */}
      {Array.from({ length: 8 }).map((_, index) => (
        <Motion.div
          key={`spark-${index}`}
          className="absolute w-1 h-1 bg-white rounded-full opacity-70 shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: [0, 1, 0], scale: [0.8, 1, 0.8] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            delay: index * 0.4,
            ease: "easeInOut",
          }}
          style={{
            left: `${20 + index * 8}%`,
            top: `${65 + (index % 3) * 6}%`,
          }}
        />
      ))}
    </section>
  );
};

export default Hero;
