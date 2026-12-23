import EventCard from './EventCard';

export default function RelatedEvents({ events }) {
  if (!events?.length) return null;

  return (
    <section className="space-y-5 pt-8 border-t border-brand-dark/10">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
          More Updates
        </div>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark">
          Related Events &amp; Announcements
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {events.map((ev) => (
          <EventCard key={ev.slug} event={ev} />
        ))}
      </div>
    </section>
  );
}
