import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Calendar } from 'lucide-react';
import { EVENTS_DATA } from './data/eventsData';
import EventBreadcrumb from './components/EventBreadcrumb';
import EventInformation from './components/EventInformation';
import RelatedEvents from './components/RelatedEvents';

export default function EventDetailPage() {
  const { slug } = useParams();
  const prefersReduced = useReducedMotion();
  const event = EVENTS_DATA.find((e) => e.slug === slug);

  useEffect(() => {
    if (event) {
      document.title = `${event.title} | SchoolOS`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', event.introduction);
    } else {
      document.title = 'Event Not Found | SchoolOS';
    }
  }, [event]);

  if (!event) {
    return (
      <div className="py-12 max-w-xl mx-auto text-center space-y-4">
        <div className="text-xs font-mono uppercase tracking-wider text-brand-accent">
          Not Found
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-brand-dark">
          Event or announcement not found.
        </h1>
        <p className="text-sm text-brand-dark/65">
          The requested event record does not exist or may have been moved.
        </p>
        <div className="pt-2">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const related = EVENTS_DATA.filter((e) => e.slug !== event.slug);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="space-y-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <EventBreadcrumb title={event.title} />
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Events
        </Link>
      </div>

      {/* Event Header */}
      <header className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark font-semibold">
            {event.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-brand-dark/60">
            <Calendar className="h-3.5 w-3.5" />
            {event.date}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter leading-[1.08] text-brand-dark">
          {event.title}
        </h1>

        <p className="text-sm md:text-base leading-relaxed text-brand-dark/75">
          {event.introduction}
        </p>
      </header>

      {/* Main Content + Event Information Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8 space-y-7">
          {event.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-brand-dark">
                {sec.heading}
              </h2>
              <p className="text-sm leading-relaxed text-brand-dark/75">{sec.body}</p>
            </section>
          ))}
        </article>

        <div className="lg:col-span-4">
          <EventInformation event={event} />
        </div>
      </div>

      <RelatedEvents events={related} />
    </motion.div>
  );
}
