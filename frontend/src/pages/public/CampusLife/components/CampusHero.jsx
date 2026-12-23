import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import heroCampusImg from '../../../../assets/hero-campus.jpg';

export default function CampusHero() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-6 space-y-5"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          <Sparkles className="h-3.5 w-3.5 text-blue-sky" />
          STUDENT EXPERIENCE
        </div>

        <h1 className="text-[clamp(2rem,4.5vw,3.75rem)] font-bold tracking-tighter leading-[1.05] text-brand-dark">
          Life beyond the classroom.
        </h1>

        <p className="text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-xl">
          Sports, clubs, cultural celebrations, and mentorship programs that build confidence and
          teamwork.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <a
            href="#activities"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-blue-rich"
          >
            Explore Campus Life
            <ArrowDown className="h-4 w-4" />
          </a>
          <Link
            to="/gallery"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-dark/15 bg-surface-card px-6 py-3 text-xs font-bold text-brand-dark transition-colors hover:border-brand-accent hover:text-brand-accent"
          >
            View Gallery
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-6"
      >
        <div className="overflow-hidden rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-2 shadow-sm">
          <img
            src={heroCampusImg}
            alt="Students and educators collaborating in the campus library"
            loading="eager"
            className="w-full h-auto rounded-[1.35rem] object-cover"
          />
        </div>
      </motion.div>
    </section>
  );
}
