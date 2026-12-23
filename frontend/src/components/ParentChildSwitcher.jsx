import { GraduationCap, Users, CheckCircle2 } from 'lucide-react';
import { useParentChild } from '../context/ParentChildContext';

export default function ParentChildSwitcher({ label = 'Active Child Workspace' }) {
  const { children, selectedChildId, setSelectedChildId, loadingChildren } = useParentChild();

  if (loadingChildren) {
    return (
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4 animate-pulse">
        <div className="h-4 w-40 bg-brand-dark/10 rounded mb-3" />
        <div className="flex gap-3">
          <div className="h-14 w-56 bg-brand-dark/5 rounded-xl" />
          <div className="h-14 w-56 bg-brand-dark/5 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!children.length) {
    return (
      <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-5 flex items-center gap-3 text-sm text-brand-dark/70">
        <Users className="w-5 h-5 text-brand-accent shrink-0" />
        <div>
          <p className="font-semibold text-brand-dark">No children linked to this account</p>
          <p className="text-xs text-brand-dark/60 mt-0.5">
            Contact your campus administrator to link student enrollment records to your parent profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-card border border-brand-dark/10 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-dark/55 flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-brand-accent" />
          {label}
        </span>
        <span className="text-xs text-brand-dark/50">
          {children.length} linked {children.length === 1 ? 'child' : 'children'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Select linked child">
        {children.map((child) => {
          const active = child._id === selectedChildId;
          const initials = child.fullName
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <button
              key={child._id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedChildId(child._id)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-surface-obsidian text-white border-surface-obsidian shadow-sm'
                  : 'bg-brand-cream/60 text-brand-dark border-brand-dark/10 hover:border-brand-accent/40 hover:bg-surface-tint/60'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  active ? 'bg-accent-dark-ui text-brand-dark' : 'bg-surface-obsidian/10 text-surface-obsidian'
                }`}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold truncate">{child.fullName}</span>
                  {active && <CheckCircle2 className="w-3.5 h-3.5 text-accent-dark-ui shrink-0" />}
                </div>
                <p className={`text-[11px] truncate ${active ? 'text-white/75' : 'text-brand-dark/60'}`}>
                  {child.studentCode} · Grade {child.grade}
                  {child.section}
                  {child.stream && child.stream !== 'NONE' ? ` · ${child.stream}` : ''}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
