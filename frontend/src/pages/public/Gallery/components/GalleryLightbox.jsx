import { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function GalleryLightbox({ items, activeIndex, onClose, onPrev, onNext }) {
  const prefersReduced = useReducedMotion();
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const isOpen = activeIndex !== null && Boolean(items[activeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose, onNext, onPrev]);

  const item = isOpen ? items[activeIndex] : null;

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Image preview: ${item.title}`}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? false : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-obsidian/90 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReduced ? false : { scale: 0.97, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={prefersReduced ? false : { scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-[1.75rem] bg-surface-card p-4 sm:p-6 shadow-2xl"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close image preview"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/12 bg-surface-card text-brand-dark hover:border-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-hidden rounded-2xl bg-surface-tint">
              <img
                src={item.image}
                alt={item.alt}
                className="w-full max-h-[60dvh] object-contain"
              />
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
                  {item.category}
                </span>
                <h2 className="text-lg font-bold text-brand-dark">{item.title}</h2>
                <p className="text-xs sm:text-sm text-brand-dark/70">{item.description}</p>
              </div>

              {items.length > 1 && (
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/12 bg-surface-card text-brand-dark hover:border-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/12 bg-surface-card text-brand-dark hover:border-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
