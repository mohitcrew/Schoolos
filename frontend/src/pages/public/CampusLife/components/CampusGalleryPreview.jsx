import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { GALLERY_PREVIEW_ITEMS } from '../data/campusLifeData';

export default function CampusGalleryPreview() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            MOMENTS THAT MATTER
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-brand-dark">
            A glimpse into everyday campus life.
          </h2>
          <p className="text-sm text-brand-dark/70">
            Explore moments of creativity, collaboration, celebration, and discovery.
          </p>
        </div>

        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/15 bg-surface-card px-5 py-2.5 text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent shrink-0 self-start sm:self-auto"
        >
          Explore Full Gallery
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Asymmetric Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {GALLERY_PREVIEW_ITEMS.map((item) => (
          <Link
            key={item.id}
            to="/gallery"
            className={`group relative overflow-hidden rounded-[1.5rem] border border-brand-dark/10 bg-surface-card ${item.span}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              className="w-full h-56 sm:h-64 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-dark/80 via-brand-dark/30 to-transparent p-5 text-white">
              <span className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                {item.category}
              </span>
              <div className="text-sm font-bold">{item.title}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
