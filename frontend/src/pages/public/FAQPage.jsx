import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search, Plus, Minus, X, ArrowUpRight } from 'lucide-react';
import api from '../../lib/api';

const CATEGORIES = [
  'All Questions',
  'About SchoolOS',
  'Features & Portals',
  'Pricing & Subscriptions',
  'Security & Privacy',
  'Setup & Onboarding',
  'Technical Support',
];

export default function FAQPage() {
  const prefersReduced = useReducedMotion();
  const [faqs, setFaqs] = useState([]);
  const [category, setCategory] = useState('All Questions');
  const [search, setSearch] = useState('');
  const [openIds, setOpenIds] = useState(['faq-1']);

  useEffect(() => {
    document.title = 'FAQ | SchoolOS';
    api
      .get('/public/faqs')
      .then((res) => setFaqs(res.data.faqs || []))
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      const catOk = category === 'All Questions' || item.category === category;
      const qOk =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [faqs, category, search]);

  const toggleItem = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* 1. Hero Section */}
      <section className="space-y-5 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          GOT QUESTIONS?
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
          Frequently Asked Questions.
        </h1>
        <p className="text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-2xl mx-auto">
          Find answers about SchoolOS, its features, subscriptions, security, and how to get
          started.
        </p>

        {/* Search Field */}
        <div className="relative max-w-xl mx-auto pt-2">
          <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for your questions..."
            className="w-full rounded-2xl border border-brand-dark/12 bg-surface-card pl-11 pr-10 py-3 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 mt-1 flex h-7 w-7 items-center justify-center rounded-full text-brand-dark/50 hover:bg-surface-tint hover:text-brand-dark"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* 2. Category Filters */}
      <section className="space-y-6">
        <div className="flex flex-nowrap overflow-x-auto pb-1 lg:flex-wrap lg:justify-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-brand-accent text-white'
                    : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3. Accordion List */}
        {filtered.length === 0 ? (
          <div className="rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-10 text-center space-y-3">
            <div className="text-base font-bold text-brand-dark">No matching questions found.</div>
            <p className="text-xs sm:text-sm text-brand-dark/65">
              Try a different keyword or clear your search filter.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All Questions');
                }}
                className="rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
              >
                Clear Search
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const isOpen = openIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card overflow-hidden transition-colors hover:border-brand-accent/35"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.id)}
                    className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                        {item.category}
                      </span>
                      <div className="text-sm sm:text-base font-bold text-brand-dark">{item.q}</div>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-tint text-brand-dark">
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReduced ? false : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 text-xs sm:text-sm leading-relaxed text-brand-dark/75 border-t border-brand-dark/6 pt-3">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Still Have Questions CTA */}
      <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-9 text-white border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Still have questions?</h2>
          <p className="text-xs sm:text-sm text-white/75 max-w-xl">
            Our team is here to help you understand how SchoolOS can support your institution.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/help"
            className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/10"
          >
            Contact Support
          </Link>
          <Link
            to="/book-demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-dark-ui px-5 py-2.5 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90"
          >
            Book a Demo
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
