export default function GalleryFilters({ categories, activeCategory, onChange, counts }) {
  return (
    <div
      role="tablist"
      aria-label="Gallery categories"
      className="flex flex-nowrap overflow-x-auto pb-1 sm:flex-wrap gap-2"
    >
      {categories.map((cat) => {
        const active = activeCategory === cat;
        return (
          <button
            key={cat}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(cat)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 ${
              active
                ? 'bg-brand-accent text-white'
                : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
            }`}
          >
            {cat}
            {typeof counts?.[cat] === 'number' && (
              <span
                className={`ml-1.5 font-mono text-[10px] ${
                  active ? 'text-white/80' : 'text-brand-dark/45'
                }`}
              >
                {counts[cat]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
