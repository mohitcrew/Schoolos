import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import PublicNavbar from '../components/public/PublicNavbar';
import PublicFooter from '../components/public/PublicFooter';

export default function PublicLayout({ children }) {
  const [announcement, setAnnouncement] = useState(
    'ADMISSIONS 2026–27: Classes 1–12 & Intermediate (MPC · BiPC · CEC) Open'
  );

  useEffect(() => {
    api
      .get('/cms')
      .then((res) => {
        if (res.data?.config?.announcementText) {
          setAnnouncement(res.data.config.announcementText);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark flex flex-col">
      <div className="bg-surface-obsidian text-white px-4 py-2 text-center text-[11px] font-mono tracking-wide border-b border-white/15">
        <span>{announcement}</span>
        <Link to="/book-demo" className="underline text-accent-dark-ui hover:text-white ml-2">
          Book a Demo →
        </Link>
      </div>
      <PublicNavbar />
      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-6xl py-8 sm:py-12">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
