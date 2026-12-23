import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import CampusHero from './components/CampusHero';
import StudentLifeOverview from './components/StudentLifeOverview';
import StudentActivities from './components/StudentActivities';
import CampusFacilities from './components/CampusFacilities';
import StudentDevelopment from './components/StudentDevelopment';
import CampusGalleryPreview from './components/CampusGalleryPreview';
import CampusLifeCTA from './components/CampusLifeCTA';

export default function CampusLifePage() {
  const { pathname } = useLocation();
  const isFacilities = pathname === '/facilities';

  useEffect(() => {
    document.title = isFacilities ? 'Facilities | SchoolOS' : 'Campus Life | SchoolOS';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Discover student life beyond the classroom, including clubs, cultural activities, sports, mentorship, and learning environments.'
      );
    }
  }, [isFacilities]);

  if (isFacilities) {
    return (
      <div className="space-y-14">
        <CampusFacilities />
        <CampusLifeCTA />
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <CampusHero />
      <StudentLifeOverview />
      <StudentActivities />
      <CampusFacilities />
      <StudentDevelopment />
      <CampusGalleryPreview />
      <CampusLifeCTA />
    </div>
  );
}
