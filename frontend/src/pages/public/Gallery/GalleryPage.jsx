import { useState, useEffect, useMemo, useCallback } from 'react';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from './data/galleryData';
import GalleryHero from './components/GalleryHero';
import GalleryFilters from './components/GalleryFilters';
import GalleryGrid from './components/GalleryGrid';
import GalleryLightbox from './components/GalleryLightbox';
import GalleryEmptyState from './components/GalleryEmptyState';
import GalleryCTA from './components/GalleryCTA';

export default function GalleryPage() {
  const [category, setCategory] = useState('ALL');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    document.title = 'Campus Gallery | SchoolOS';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Explore the SchoolOS campus gallery featuring academic environments, collaborative learning spaces, and student experiences.'
      );
    }
  }, []);

  const counts = useMemo(() => {
    const map = { ALL: GALLERY_ITEMS.length };
    for (const cat of GALLERY_CATEGORIES) {
      if (cat !== 'ALL') {
        map[cat] = GALLERY_ITEMS.filter((item) => item.category === cat).length;
      }
    }
    return map;
  }, []);

  const filteredItems = useMemo(
    () =>
      GALLERY_ITEMS.filter((item) => category === 'ALL' || item.category === category),
    [category]
  );

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setLightboxIndex(null);
  };

  const handlePrev = useCallback(() => {
    setLightboxIndex((i) => (i === null ? 0 : (i - 1 + filteredItems.length) % filteredItems.length));
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((i) => (i === null ? 0 : (i + 1) % filteredItems.length));
  }, [filteredItems.length]);

  return (
    <div className="space-y-12">
      <GalleryHero />

      <section className="space-y-6">
        <GalleryFilters
          categories={GALLERY_CATEGORIES}
          activeCategory={category}
          onChange={handleCategoryChange}
          counts={counts}
        />

        {filteredItems.length === 0 ? (
          <GalleryEmptyState onReset={() => handleCategoryChange('ALL')} />
        ) : (
          <GalleryGrid items={filteredItems} onSelect={setLightboxIndex} />
        )}
      </section>

      <GalleryCTA />

      <GalleryLightbox
        items={filteredItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </div>
  );
}
