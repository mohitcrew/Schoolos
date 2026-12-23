import { useState, useEffect, useMemo } from 'react';
import { EVENT_FILTER_TABS, EVENTS_DATA } from './data/eventsData';
import EventsHero from './components/EventsHero';
import EventFilters from './components/EventFilters';
import EventGrid from './components/EventGrid';

export default function EventsPage() {
  const [activeTab, setActiveTab] = useState('ALL');

  useEffect(() => {
    document.title = 'Events & News | SchoolOS';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Stay connected with the latest academic updates, campus activities, important announcements, and upcoming events on SchoolOS.'
      );
    }
  }, []);

  const filteredEvents = useMemo(() => {
    if (activeTab === 'ALL') return EVENTS_DATA;
    if (activeTab === 'EVENTS') return EVENTS_DATA.filter((e) => e.type === 'EVENT');
    return EVENTS_DATA.filter((e) => e.type === 'NEWS');
  }, [activeTab]);

  return (
    <div className="space-y-10">
      <EventsHero />
      <section className="space-y-6">
        <EventFilters tabs={EVENT_FILTER_TABS} activeTab={activeTab} onChange={setActiveTab} />
        <EventGrid events={filteredEvents} />
      </section>
    </div>
  );
}
