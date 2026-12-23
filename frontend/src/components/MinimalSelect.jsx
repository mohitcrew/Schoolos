import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check, X } from 'lucide-react';

/**
 * Dual-mode MinimalSelect (AtoZenius Design Rulebook Section 5A):
 * - Zero native <select> elements anywhere.
 * - Desktop (>= 640px): createPortal floating menu anchored to trigger, viewport-clamped, auto-flipping upward.
 * - Mobile (< 640px): Full-width Bottom Sheet with dimmed backdrop, grabber handle, close button, and 2-line touch rows.
 */
export default function MinimalSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  label = '',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [menuStyle, setMenuStyle] = useState({});
  const [flipUp, setFlipUp] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updateViewport = useCallback(() => {
    setIsMobile(window.innerWidth < 640);
  }, []);

  const positionMenu = useCallback(() => {
    if (!triggerRef.current || window.innerWidth < 640) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = Math.min(280, options.length * 48 + 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldFlip = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    setFlipUp(shouldFlip);
    const width = Math.max(rect.width, 210);
    const left = Math.min(rect.left, window.innerWidth - width - 12);

    setMenuStyle({
      position: 'fixed',
      left: Math.max(12, left),
      width,
      top: shouldFlip ? undefined : rect.bottom + 6,
      bottom: shouldFlip ? window.innerHeight - rect.top + 6 : undefined,
      zIndex: 9999,
    });
  }, [options.length]);

  useEffect(() => {
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, [updateViewport]);

  useEffect(() => {
    if (!open) return;
    positionMenu();

    const handleClickOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => {
      if (!isMobile) positionMenu();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open, isMobile, positionMenu]);

  const handleSelect = (val) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card px-4 py-2.5 text-left text-xs sm:text-sm font-medium text-brand-dark transition-colors hover:border-brand-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/35"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="shrink-0 max-w-[68%] truncate font-semibold text-brand-dark">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.meta && (
            <span className="flex-1 min-w-0 truncate text-[11px] font-mono text-brand-dark/50">
              {selectedOption.meta}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-brand-dark/50 transition-transform duration-150 ${
            open ? 'rotate-180 text-brand-accent' : ''
          }`}
        />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && !isMobile && (
              <motion.div
                ref={menuRef}
                style={menuStyle}
                initial={{ opacity: 0, y: flipUp ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: flipUp ? 4 : -4, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="max-h-72 overflow-y-auto rounded-2xl border border-brand-dark/10 bg-surface-card/95 p-1.5 shadow-xl backdrop-blur-xl"
              >
                {options.map((opt) => {
                  const active = opt.value === value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-accent-soft text-brand-accent font-semibold'
                          : 'text-brand-dark hover:bg-surface-tint'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate">{opt.label}</div>
                        {opt.meta && (
                          <div className="truncate text-[10px] font-mono text-brand-dark/50">
                            {opt.meta}
                          </div>
                        )}
                      </div>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-brand-accent" />}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {open && isMobile && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[9999] flex items-end bg-surface-obsidian/40 backdrop-blur-[2px]"
                onClick={() => setOpen(false)}
              >
                <motion.div
                  ref={menuRef}
                  initial={{ y: 24, opacity: 0.9 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 24, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-h-[75dvh] overflow-y-auto rounded-t-[1.75rem] border-t border-brand-dark/10 bg-surface-card p-5 pb-8"
                >
                  <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-brand-dark/15" />
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-brand-dark/50">
                      {label || placeholder}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/10 text-brand-dark/70"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-brand-dark/8">
                    {options.map((opt) => {
                      const active = opt.value === value;
                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          onClick={() => handleSelect(opt.value)}
                          className="w-full flex items-center justify-between gap-3 py-3 text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-sm font-semibold truncate ${
                                active ? 'text-brand-accent' : 'text-brand-dark'
                              }`}
                            >
                              {opt.label}
                            </div>
                            {opt.meta && (
                              <div className="text-[11px] font-mono text-brand-dark/50 truncate">
                                {opt.meta}
                              </div>
                            )}
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0 text-brand-accent" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
