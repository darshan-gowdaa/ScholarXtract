import { motion as Motion } from 'framer-motion'

const Hero = () => (
  <section className="text-center">
    <Motion.p
      className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.2em] text-white/70"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      Google Scholar • XLSX ready • Anti-blocking aware
    </Motion.p>
    <Motion.h1
      className="mt-6 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
    >
      Paste a Scholar profile.{' '}
      <span className="text-transparent bg-gradient-to-r from-accent-rose via-accent-sky to-accent-sun bg-clip-text">
        Ship decision-ready sheets
      </span>
    </Motion.h1>
    <Motion.p
      className="mx-auto mt-4 max-w-3xl text-lg text-white/70"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      Easy to use!.
      Click on the "Use example" button to try it out.
    </Motion.p>
  </section>
)

export default Hero

