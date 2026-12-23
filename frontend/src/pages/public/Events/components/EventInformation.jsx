import { Link } from 'react-router-dom';
import { Calendar, Tag, Users, Info, ArrowUpRight } from 'lucide-react';

export default function EventInformation({ event }) {
  const rows = [
    { icon: Calendar, label: 'Event Date', value: event.date },
    { icon: Tag, label: 'Category', value: event.category },
    { icon: Users, label: 'Applicable Groups', value: event.applicableGroups },
    { icon: Info, label: 'Status', value: event.status },
  ];

  return (
    <aside className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-5">
      <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
        Event Information
      </div>

      <div className="divide-y divide-brand-dark/8">
        {rows.map((r) => (
          <div key={r.label} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
            <r.icon className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                {r.label}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-brand-dark mt-0.5">
                {r.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Link
        to={event.ctaTo}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-3 text-xs font-bold text-white hover:bg-blue-rich"
      >
        {event.ctaLabel}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </aside>
  );
}
