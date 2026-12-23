export default function GalleryEmptyState({ onReset }) {
  return (
    <div className="rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-10 text-center space-y-3">
      <div className="text-base font-bold text-brand-dark">No moments to display just yet.</div>
      <p className="text-xs sm:text-sm text-brand-dark/65">
        More campus experiences will be added soon.
      </p>
      <div className="pt-2">
        <button
          type="button"
          onClick={onReset}
          className="rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich"
        >
          View All Moments
        </button>
      </div>
    </div>
  );
}
