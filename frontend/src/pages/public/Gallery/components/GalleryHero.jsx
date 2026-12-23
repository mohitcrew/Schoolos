import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import heroCampusImg from '../../../../assets/hero-campus.jpg';

export default function GalleryHero() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-6 space-y-4"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          <Sparkles className="h-3.5 w-3.5 text-blue-sky" />
          MEDIA &amp; SHOWCASE
        </div>
        <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold tracking-tighter leading-[1.05] text-brand-dark">
          Campus Gallery
        </h1>
        <p className="text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-xl">
          Explore the spaces, experiences, and moments that make campus life meaningful. From
          collaborative learning to academic discovery, see the experiences that bring education to
          life.
        </p>
      </motion.div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-6"
      >
        <div className="overflow-hidden rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-2">
          <img
            src={heroCampusImg}
            alt="Collaborative campus library showcase"
            loading="eager"
            className="w-full h-56 sm:h-72 rounded-[1.35rem] object-cover"
          />
        </div>
      </motion.div>
    </section>
  );
}
