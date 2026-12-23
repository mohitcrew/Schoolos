import { motion, useReducedMotion } from 'framer-motion';
import { Monitor, Microscope, Library, Trophy } from 'lucide-react';
import { CAMPUS_FACILITIES } from '../data/campusLifeData';

const FACILITY_ICONS = {
  'smart-classrooms': Monitor,
  'science-labs': Microscope,
  'digital-library': Library,
  'sports-recreation': Trophy,
};

export default function CampusFacilities() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="space-y-8">
      <div className="max-w-2xl space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
          LEARNING ENVIRONMENTS
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-brand-dark">
          Spaces designed for discovery.
        </h2>
        <p className="text-sm leading-relaxed text-brand-dark/70">
          Explore the learning environments and facilities that support practical learning,
          curiosity, and everyday student life.
        </p>
      </div>

      {/* Alternating Showcase Panels */}
      <div className="space-y-6">
        {CAMPUS_FACILITIES.map((fac, idx) => {
          const Icon = FACILITY_ICONS[fac.id];
          const reversed = idx % 2 === 1;
          return (
            <motion.div
              key={fac.id}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="group grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-4 sm:p-6"
            >
              <div
                className={`lg:col-span-6 overflow-hidden rounded-2xl bg-surface-tint ${
                  reversed ? 'lg:order-2' : ''
                }`}
              >
                <img
                  src={fac.image}
                  alt={fac.alt}
                  loading="lazy"
                  className="w-full h-56 sm:h-64 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className={`lg:col-span-6 space-y-3 p-2 sm:p-4 ${reversed ? 'lg:order-1' : ''}`}>
                <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
                  <Icon className="h-3.5 w-3.5 text-brand-accent" />
                  {fac.tag}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-dark">
                  {fac.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/70">
                  {fac.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
