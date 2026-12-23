import heroCampusImg from '../../../../assets/hero-campus.jpg';
import academicsImg from '../../../../assets/academics-continuum.jpg';
import admissionsImg from '../../../../assets/admissions-portal.jpg';

export const OVERVIEW_HIGHLIGHTS = [
  {
    id: 'interests',
    title: 'Discover Interests',
    desc: 'Hands-on clubs and creative groups help students explore new curiosities.',
  },
  {
    id: 'confidence',
    title: 'Build Confidence',
    desc: 'Supportive mentoring and stage participation nurture self-assurance.',
  },
  {
    id: 'leadership',
    title: 'Develop Leadership',
    desc: 'Student houses, projects, and team roles foster initiative and ownership.',
  },
  {
    id: 'connections',
    title: 'Create Connections',
    desc: 'Collaborative activities build lasting friendships and mutual respect.',
  },
];

export const STUDENT_ACTIVITIES = [
  {
    id: 'stem-robotics',
    title: 'STEM & Robotics Clubs',
    description: 'Weekly hands-on engineering challenges and science exhibitions.',
    tag: 'Innovation & Labs',
    featured: true,
    image: academicsImg,
    alt: 'Students exploring STEM and academic concepts',
  },
  {
    id: 'cultural-celebrations',
    title: 'Cultural Celebrations',
    description: 'Annual arts festivals, debate competitions, and community assemblies.',
    tag: 'Arts & Expression',
    featured: false,
  },
  {
    id: 'student-mentorship',
    title: 'Student Mentorship',
    description: 'Structured counselor and faculty check-ins supporting wellbeing and confidence.',
    tag: 'Guidance & Care',
    featured: false,
  },
  {
    id: 'sports-athletics',
    title: 'Sports & Athletics',
    description:
      'Opportunities to develop teamwork, discipline, sportsmanship, and confidence through physical activities.',
    tag: 'Teamwork & Fitness',
    featured: false,
    image: heroCampusImg,
    alt: 'Students collaborating across campus activities',
  },
];

export const CAMPUS_FACILITIES = [
  {
    id: 'smart-classrooms',
    title: 'Smart Classrooms',
    description:
      'Interactive digital boards connected with daily attendance and homework workflows.',
    tag: 'Connected Learning',
    image: heroCampusImg,
    alt: 'Modern classroom and collaborative study space',
  },
  {
    id: 'science-labs',
    title: 'Science Laboratories',
    description:
      'Dedicated Physics, Chemistry, and Biology labs for High School and Intermediate practicals.',
    tag: 'Practical Discovery',
    image: academicsImg,
    alt: 'Science and laboratory learning illustration',
  },
  {
    id: 'digital-library',
    title: 'Digital & Print Library',
    description: 'Curated reading rooms, reference collections, and circulation tracking.',
    tag: 'Research & Reading',
    image: admissionsImg,
    alt: 'Collaborative campus reading and guidance environment',
  },
  {
    id: 'sports-recreation',
    title: 'Sports & Recreation Spaces',
    description: 'Spaces that encourage physical activity, teamwork, and healthy recreation.',
    tag: 'Active Campus',
    image: heroCampusImg,
    alt: 'Students engaging in campus recreation and teamwork',
  },
];

export const DEVELOPMENT_PILLARS = [
  {
    title: 'Confidence',
    desc: 'Encourage students to express ideas and participate.',
  },
  {
    title: 'Teamwork',
    desc: 'Build collaboration and mutual respect.',
  },
  {
    title: 'Creativity',
    desc: 'Give students opportunities to experiment and innovate.',
  },
  {
    title: 'Leadership',
    desc: 'Encourage responsibility and initiative.',
  },
];

export const GALLERY_PREVIEW_ITEMS = [
  {
    id: 'gp-1',
    title: 'Collaborative Campus Library',
    category: 'Campus',
    src: heroCampusImg,
    alt: 'Students and faculty collaborating in the campus library',
    span: 'md:col-span-7',
  },
  {
    id: 'gp-2',
    title: 'K–12 Academic Continuum',
    category: 'Academics',
    src: academicsImg,
    alt: 'Academic progression across Primary to Intermediate',
    span: 'md:col-span-5',
  },
  {
    id: 'gp-3',
    title: 'Mentorship & Family Engagement',
    category: 'Community',
    src: admissionsImg,
    alt: 'Counselor welcoming parents and student',
    span: 'md:col-span-12',
  },
];
