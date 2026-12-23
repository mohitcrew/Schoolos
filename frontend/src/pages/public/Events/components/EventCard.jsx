import { Link } from 'react-router-dom';
import { Calendar, ArrowUpRight } from 'lucide-react';

export default function EventCard({ event }) {
  return (
    <article
      className={`rounded-[1.5rem] bg-surface-card p-6 flex flex-col justify-between transition-colors ${
        event.featured
          ? 'border-2 border-brand-accent/40 hover:border-brand-accent'
          : 'border border-brand-dark/10 hover:border-brand-accent/50'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
          <span className="rounded-full bg-accent-soft px-3 py-1 uppercase tracking-wider text-brand-dark font-semibold">
            {event.category}
          </span>
          <span className="inline-flex items-center gap-1 text-brand-dark/55">
            <Calendar className="h-3 w-3" />
            {event.date}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-brand-dark">
          {event.title}
        </h2>

        <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/70">
          {event.description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-brand-dark/8">
        <Link
          to={`/events/${event.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline"
        >
          Read Details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
