import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function GalleryCTA() {
  return (
    <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-10 text-white border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div className="space-y-2 max-w-2xl">
        <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
          EXPERIENCE SCHOOLOS
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
          Every learning journey deserves to be seen.
        </h2>
        <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
          Discover how SchoolOS brings academic experiences, campus engagement, and school
          operations together.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 shrink-0">
        <Link
          to="/book-demo"
          className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-6 py-3 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90"
        >
          Book a Demo
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to="/campus-life"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-white/10"
        >
          Explore Campus Life
        </Link>
      </div>
    </section>
  );
}
