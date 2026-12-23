import { motion, useReducedMotion } from 'framer-motion';
import { Expand } from 'lucide-react';

export default function GalleryGrid({ items, onSelect }) {
  const prefersReduced = useReducedMotion();

  const spanForIndex = (idx, total) => {
    if (total === 1) return 'md:col-span-12';
    if (idx === 0) return 'md:col-span-7';
    if (idx === 1) return 'md:col-span-5';
    return 'md:col-span-12';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      {items.map((item, idx) => (
        <motion.button
          key={item.id}
          type="button"
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => onSelect(idx)}
          className={`group text-left rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-3 transition-colors hover:border-brand-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 ${spanForIndex(
            idx,
            items.length
          )}`}
        >
          <div className="relative overflow-hidden rounded-2xl bg-surface-tint">
            <img
              src={item.image}
              alt={item.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                idx === 0 ? 'h-64 sm:h-80' : 'h-60 sm:h-72'
              }`}
            />
            <div className="absolute inset-0 bg-brand-dark/0 group-hover:bg-brand-dark/15 transition-colors flex items-start justify-end p-3">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity flex h-8 w-8 items-center justify-center rounded-full bg-surface-card/90 text-brand-dark shadow-sm">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="p-2.5 pt-3.5 space-y-1">
            <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
              {item.category}
            </span>
            <h2 className="text-base sm:text-lg font-bold text-brand-dark">{item.title}</h2>
            <p className="text-xs sm:text-sm text-brand-dark/70 leading-relaxed">
              {item.description}
            </p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
