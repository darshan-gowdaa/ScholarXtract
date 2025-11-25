import { motion as Motion } from "framer-motion";

const Hero = () => (
  <section className="text-center">
    <Motion.p
      className="mx-auto inline-flex flex-wrap items-center justify-center gap-1 sm:gap-2 rounded-full border border-white/15 bg-white/5 px-3 sm:px-4 py-1 text-xs uppercase tracking-[0.2em] text-white/70"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      Scholar To Excel • Zero Manual Copy-Paste • Stealth scraping
    </Motion.p>
    <Motion.h1
      className="mt-4 sm:mt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold leading-tight text-white"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
    >
      Pull titles, authors, years & citations—automatically.{" "}
      <span className="text-transparent bg-gradient-to-r from-accent-rose via-accent-sky to-accent-sun bg-clip-text">
        ScholarXtract
      </span>
    </Motion.h1>
    <Motion.p
      className="mx-auto mt-3 sm:mt-4 max-w-3xl text-base sm:text-lg text-white/70 px-2"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      Paste a Google Scholar profile — export a polished XLSX. Extract author's
      publications and links in one click. No copy-paste, no fuss.
    </Motion.p>
  </section>
);

export default Hero;
