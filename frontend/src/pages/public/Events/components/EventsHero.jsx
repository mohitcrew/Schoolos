import { motion, useReducedMotion } from 'framer-motion';

export default function EventsHero() {
  const prefersReduced = useReducedMotion();

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-3xl space-y-4"
    >
      <div className="inline-flex items-center rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
        EVENTS &amp; ANNOUNCEMENTS
      </div>
      <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tighter text-brand-dark">
        Events &amp; News
      </h1>
      <p className="text-sm md:text-base leading-relaxed text-brand-dark/70">
        Stay connected with the latest academic updates, campus activities, important
        announcements, and upcoming events.
      </p>
    </motion.section>
  );
}
