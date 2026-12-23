import heroCampusImg from '../../../../assets/hero-campus.jpg';
import academicsImg from '../../../../assets/academics-continuum.jpg';
import admissionsImg from '../../../../assets/admissions-portal.jpg';

export const GALLERY_CATEGORIES = ['ALL', 'Campus', 'Academics', 'Activities'];

export const GALLERY_ITEMS = [
  {
    id: 'collaborative-campus-library',
    title: 'Collaborative Campus Library',
    category: 'Campus',
    image: heroCampusImg,
    description: 'Students and faculty working together in the digital learning commons.',
    alt: 'Collaborative campus library with students and teacher',
  },
  {
    id: 'k12-academic-continuum',
    title: 'K–12 Academic Continuum',
    category: 'Academics',
    image: academicsImg,
    description: 'Structured progression from Primary literacy to Intermediate sciences.',
    alt: 'K-12 academic progression from books to science and graduation',
  },
  {
    id: 'admissions-family-welcome',
    title: 'Admissions & Family Welcome',
    category: 'Activities',
    image: admissionsImg,
    description: 'Counselors guiding families through digital enrollment and onboarding.',
    alt: 'Admissions counselor welcoming parents and student',
  },
];
