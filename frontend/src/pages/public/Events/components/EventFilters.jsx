export default function EventFilters({ tabs, activeTab, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Filter events and news"
      className="flex flex-wrap gap-2"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab;
        return (
          <button
            key={tab}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 ${
              active
                ? 'bg-brand-accent text-white'
                : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}
