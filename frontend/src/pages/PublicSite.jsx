import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Award,
  Microscope,
  Library,
  Trophy,
  Monitor,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Quote,
  HeartHandshake,
  GraduationCap,
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from './LoginPage';
import MinimalSelect from '../components/MinimalSelect';
import FacultySection from './FacultySection';
import AboutSection from './AboutSection';
import heroCampusImg from '../assets/hero-campus.jpg';
import academicsImg from '../assets/academics-continuum.jpg';
import admissionsImg from '../assets/admissions-portal.jpg';

const PUBLIC_NAV = [
  { path: '/', label: 'Home' },
  { path: '/academics', label: 'Academics' },
  { path: '/admissions', label: 'Admissions' },
  { path: '/faculty', label: 'Faculty' },
  { path: '/about', label: 'About' },
  { path: '/pricing', label: 'Pricing' },
];

const STAGES = [
  {
    code: '01 · GRADES 1–5',
    title: 'Primary School',
    desc: 'Competency-led literacy, numeracy, phonics remediation, and verified gate pickup.',
    highlights: ['Activity Rubrics', 'Allergy & Health Vault', 'Parent Daily Digest'],
  },
  {
    code: '02 · GRADES 6–8',
    title: 'Middle School',
    desc: 'Structured STEM & humanities labs, periodic assessments, and early mentor check-ins.',
    highlights: ['Lab & Library Circulation', 'Continuous Assessment', 'Club & House Tracking'],
  },
  {
    code: '03 · GRADES 9–10',
    title: 'High School',
    desc: 'Board exam blueprints, 10-day rolling attendance safeguarding, and counselor support.',
    highlights: ['Board Blueprints', 'Attendance Risk Engine', 'Counselor Cases'],
  },
  {
    code: '04 · GRADES 11–12',
    title: 'Intermediate',
    desc: 'Dedicated MPC, BiPC, CEC, MEC & Humanities streams with lab batching and career prep.',
    highlights: ['Stream Electives', 'Practical Lab Batches', 'Board & Career Readiness'],
  },
];

const WHY_SCHOOLOS = [
  {
    icon: Award,
    title: 'Quality Education',
    desc: 'Structured CBSE/State & Intermediate curricula with measurable competency milestones.',
  },
  {
    icon: GraduationCap,
    title: 'Expert Faculty',
    desc: 'Experienced subject specialists mentoring cohorts from foundational grades to board exams.',
  },
  {
    icon: Monitor,
    title: 'Modern Learning',
    desc: 'Digital assignments, instant feedback, and unified parent-student-teacher portals.',
  },
  {
    icon: HeartHandshake,
    title: 'Student Support',
    desc: 'Proactive 10-day attendance safeguarding and counselor-guided remediation plans.',
  },
];

const FACULTY = [
  {
    name: 'Dr. Kavitha Menon',
    role: 'Principal & Academic Director',
    exp: '18+ Years · Curriculum & Governance',
    bio: 'Leads Class 1–12 academic quality, board compliance, and campus safeguarding.',
  },
  {
    name: 'Prof. Arjun Malhotra',
    role: 'Head of Intermediate Sciences (MPC)',
    exp: '12+ Years · Physics & Applied Maths',
    bio: 'Mentors Grade 11–12 MPC cohorts with structured practicals and remediation plans.',
  },
  {
    name: 'Dr. Ananya Deshpande',
    role: 'Lead — Primary & Safeguarding',
    exp: '10+ Years · Child Psychology & Literacy',
    bio: 'Oversees early-grade competency rubrics, inclusive learning, and parent engagement.',
  },
];

const FACILITIES = [
  { icon: Microscope, title: 'Science & Robotics Labs', desc: 'Dedicated Physics, Chemistry, Biology & STEM innovation labs.' },
  { icon: Library, title: 'Digital & Print Library', desc: '14,000+ curated volumes and quiet collaborative study zones.' },
  { icon: Trophy, title: 'Athletics & Indoor Sports', desc: 'Multi-sport courts, coaching tracks, and annual house tournaments.' },
  { icon: Monitor, title: 'Connected Smart Classrooms', desc: 'Interactive boards synced with daily attendance and homework desks.' },
];

const PRICING_PLANS = [
  {
    name: 'Starter Campus',
    price: '₹4,999',
    period: '/ month',
    limit: 'Up to 300 Students',
    desc: 'Essential digital operations for growing Primary & Middle schools.',
    features: ['Student 360 Directory', 'Daily Roll Call & Attendance', 'Parent & Student Portals'],
    featured: false,
  },
  {
    name: 'Growth School',
    price: '₹11,999',
    period: '/ month',
    limit: 'Up to 1,200 Students',
    desc: 'Complete Class 1–12 + Intermediate SaaS for full-scale schools.',
    features: [
      'Intermediate Streams (MPC/BiPC/CEC)',
      'Fee Ledger & UPI Reconciliation',
      'Assignments & Grading Desk',
      'Admissions Lead Pipeline',
    ],
    featured: true,
  },
  {
    name: 'Enterprise Multi-Campus',
    price: 'Custom',
    period: 'per campus',
    limit: 'Unlimited Students',
    desc: 'Governance, AI HITL agents, and custom CMS for school groups.',
    features: [
      'Agentic Safeguarding & Briefing Desk',
      'Live Public Website CMS',
      'Immutable Audit Logs & RBAC',
      'Dedicated 10-Day Onboarding',
    ],
    featured: false,
  },
];

const GRADE_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Grade ${i + 1}`,
  meta: i + 1 <= 5 ? 'Primary' : i + 1 <= 8 ? 'Middle' : i + 1 <= 10 ? 'High' : 'Intermediate',
}));

const STREAM_OPTIONS = [
  { value: 'MPC', label: 'MPC', meta: 'Maths, Physics, Chemistry' },
  { value: 'BiPC', label: 'BiPC', meta: 'Biology, Physics, Chemistry' },
  { value: 'CEC', label: 'CEC', meta: 'Civics, Economics, Commerce' },
  { value: 'MEC', label: 'MEC', meta: 'Maths, Economics, Commerce' },
  { value: 'HUMANITIES', label: 'Humanities', meta: 'Arts & Social Sciences' },
];

export default function PublicSite() {
  const { user } = useAuth();
  const location = useLocation();
  const portalTarget = user ? roleHomePath(user.role) : '/login';

  const [cms, setCms] = useState({
    announcementText: 'ADMISSIONS 2026–27: Classes 1–12 & Intermediate (MPC · BiPC · CEC) Open',
    heroHeadline: 'Where learning meets opportunity.',
    heroSubheadline:
      'Inspiring young minds through quality education, innovation, creativity, and a supportive learning environment.',
    contactEmail: 'admissions@schoolos.edu',
    contactPhone: '+91-9502886626',
  });

  const [form, setForm] = useState({
    studentName: '',
    guardianName: '',
    phone: '',
    email: '',
    targetGrade: 11,
    stream: 'MPC',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    api
      .get('/cms')
      .then((res) => {
        if (res.data.config) setCms(res.data.config);
      })
      .catch(() => {});
  }, []);

  const currentPath = location.pathname;

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const payload = {
        ...form,
        stream: form.targetGrade >= 11 ? form.stream : 'NONE',
      };
      const { data } = await api.post('/leads', payload);
      setSubmitSuccess(data.message || 'Inquiry submitted successfully!');
      setForm({
        studentName: '',
        guardianName: '',
        phone: '',
        email: '',
        targetGrade: 11,
        stream: 'MPC',
        message: '',
      });
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
        {currentPath === '/' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="space-y-16"
          >
            {/* 2. Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="inline-flex self-start items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-brand-dark">
                  <Sparkles className="h-3.5 w-3.5 text-blue-sky" />
                  WELCOME TO SCHOOL · SAAS PLATFORM
                </div>
                <h1 className="mt-5 text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter leading-[1.04] text-brand-dark">
                  Where learning meets opportunity.
                </h1>
                <p className="mt-4 text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-xl">
                  Inspiring young minds through quality education, innovation, creativity, and a
                  supportive learning environment.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <Link
                    to="/academics"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-blue-rich"
                  >
                    Explore Academics
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/admissions"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-dark/15 bg-surface-card px-6 py-3 text-xs font-bold text-brand-dark transition-colors hover:border-brand-accent hover:text-brand-accent"
                  >
                    Admissions
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-2 shadow-sm">
                  <img
                    src={heroCampusImg}
                    alt="Students and faculty collaborating in the SchoolOS campus library"
                    className="w-full h-auto rounded-[1.35rem] object-cover"
                  />
                </div>
              </div>
            </section>

            {/* 3. Welcome & 4. Academic Journey */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                    A foundation for every future
                  </div>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                    A connected academic journey from primary education through senior secondary learning.
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {STAGES.map((st) => (
                  <div
                    key={st.code}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                        {st.code}
                      </span>
                      <h3 className="mt-1.5 text-xl font-bold tracking-tight text-brand-dark">
                        {st.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-brand-dark/70">
                        {st.desc}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-brand-dark/8">
                      <div className="flex flex-wrap gap-1.5">
                        {st.highlights.slice(0, 2).map((h) => (
                          <span
                            key={h}
                            className="rounded-full bg-surface-tint px-3 py-1 text-[10px] font-mono text-brand-dark/75"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                      <Link
                        to="/academics"
                        className="shrink-0 text-xs font-bold text-brand-accent hover:underline"
                      >
                        Explore learning programmes →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Why SchoolOS? */}
            <section className="space-y-5">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Our Pillars
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Why choose SchoolOS?
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {WHY_SCHOOLOS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-2.5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-brand-dark">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-brand-dark/70">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 6. Principal's Message */}
            <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-9 text-white border border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 flex flex-col items-start">
                <div className="h-20 w-20 rounded-full bg-accent-dark-ui text-brand-dark flex items-center justify-center text-2xl font-bold">
                  KM
                </div>
                <div className="mt-4 text-sm font-bold">Dr. Kavitha Menon</div>
                <div className="text-[11px] font-mono text-accent-dark-ui">
                  Principal &amp; Academic Director
                </div>
              </div>
              <div className="lg:col-span-9 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                  Principal’s Message
                </div>
                <blockquote className="text-lg sm:text-xl font-medium leading-relaxed text-white/95">
                  “Every student deserves clarity, encouragement, and timely mentorship. By uniting
                  teachers, parents, and learners on one transparent platform, we ensure no child’s
                  progress or wellbeing ever falls through the cracks.”
                </blockquote>
                <div className="pt-2 text-xs font-mono text-white/65">
                  — Dr. Kavitha Menon, Main Campus
                </div>
              </div>
            </section>

            {/* 7. Academic Programs & 8. Faculty */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 overflow-hidden rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-2">
                <img
                  src={academicsImg}
                  alt="K-12 academic programs and streams"
                  className="w-full h-auto rounded-[1.2rem] object-cover"
                />
              </div>
              <div className="lg:col-span-7 space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Academic Programs &amp; Faculty
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Structured streams &amp; experienced mentors.
                </h2>
                <p className="text-sm text-brand-dark/70 leading-relaxed">
                  From foundational literacy in Grades 1–5 to Intermediate streams (MPC, BiPC, CEC,
                  MEC, Humanities) in Grades 11–12, our faculty guides every learner.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {FACULTY.map((f) => (
                    <div key={f.name} className="rounded-2xl bg-surface-tint p-3.5">
                      <div className="text-xs font-bold text-brand-dark">{f.name}</div>
                      <div className="text-[11px] text-brand-accent font-medium mt-0.5">{f.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 9. Campus Facilities & 10. Achievements */}
            <section className="space-y-6">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Discover Our Campus
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Explore the spaces, facilities, and experiences that make learning meaningful.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {FACILITIES.map((fac) => (
                  <div
                    key={fac.title}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-2"
                  >
                    <fac.icon className="h-5 w-5 text-brand-accent" />
                    <h3 className="text-sm font-bold text-brand-dark">{fac.title}</h3>
                    <p className="text-xs text-brand-dark/70 leading-relaxed">{fac.desc}</p>
                  </div>
                ))}
              </div>

              {/* Achievements Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { val: '98.4%', label: 'Board Exam Pass Rate' },
                  { val: '1:18', label: 'Faculty-to-Student Ratio' },
                  { val: '24+', label: 'STEM & Cultural Clubs' },
                  { val: '100%', label: 'Digital Parent Transparency' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl bg-surface-tint p-5">
                    <div className="text-2xl sm:text-3xl font-bold font-mono text-brand-accent">
                      {stat.val}
                    </div>
                    <div className="mt-1 text-xs font-medium text-brand-dark/75">{stat.label}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 11. Campus Life & 12. Latest Updates */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Campus Life
                </div>
                <h2 className="text-xl font-bold text-brand-dark">
                  Robotics, Debate, Sports &amp; Cultural Houses
                </h2>
                <p className="text-xs sm:text-sm text-brand-dark/70 leading-relaxed">
                  Students participate in weekly STEM workshops, inter-house athletics, literary
                  fests, and community science exhibitions throughout the academic year.
                </p>
              </div>
              <div className="lg:col-span-6 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                    Latest Updates
                  </span>
                  <Calendar className="h-4 w-4 text-brand-accent" />
                </div>
                <ul className="divide-y divide-brand-dark/8 text-xs">
                  <li className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark">2026–27 Admissions Open (Grades 1–12)</span>
                    <span className="font-mono text-[10px] text-brand-accent shrink-0">LIVE</span>
                  </li>
                  <li className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark">Intermediate MPC &amp; BiPC Lab Orientations</span>
                    <span className="font-mono text-[10px] text-brand-dark/50 shrink-0">JAN 2027</span>
                  </li>
                  <li className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark">Annual Science &amp; Innovation Expo</span>
                    <span className="font-mono text-[10px] text-brand-dark/50 shrink-0">FEB 2027</span>
                  </li>
                </ul>
              </div>
            </section>

            {/* 13. Admissions CTA Banner */}
            <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-9 text-white border border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
                  Admissions 2026–27
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  Your journey starts here.
                </h2>
                <p className="text-sm text-white/75">
                  Take the next step towards a brighter educational future.
                </p>
                <div className="pt-2">
                  <Link
                    to="/admissions"
                    className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-6 py-3 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90"
                  >
                    Apply for Admission
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-5 overflow-hidden rounded-2xl bg-white p-1.5">
                <img
                  src={admissionsImg}
                  alt="Admissions counselor welcoming parents and student"
                  className="w-full h-auto rounded-xl object-cover"
                />
              </div>
            </section>

            {/* 14. Testimonials */}
            <section className="space-y-5">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Community Voices
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Trusted by Parents &amp; Students
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    quote:
                      'Having real-time attendance, fee receipts, and teacher feedback for both my Grade 4 daughter and Grade 12 son in one Parent Portal gives us complete peace of mind.',
                    author: 'Rajesh Nair',
                    role: 'Parent · Grades 4 & 12 MPC',
                  },
                  {
                    quote:
                      'Submitting lab reports and checking teacher remarks in the Student Portal keeps our Intermediate board preparation organized without last-minute confusion.',
                    author: 'Arjun Nair',
                    role: 'Student · Grade 12 MPC',
                  },
                ].map((t) => (
                  <div
                    key={t.author}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3"
                  >
                    <Quote className="h-5 w-5 text-blue-sky" />
                    <p className="text-sm leading-relaxed text-brand-dark/80">{t.quote}</p>
                    <div className="pt-2 border-t border-brand-dark/8">
                      <div className="text-xs font-bold text-brand-dark">{t.author}</div>
                      <div className="text-[11px] font-mono text-brand-dark/55">{t.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 15. Contact & Quick Inquiry */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 rounded-[1.5rem] bg-surface-tint p-6 space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  Contact Campus
                </div>
                <h2 className="text-2xl font-bold text-brand-dark">Visit or Reach Out</h2>
                <div className="space-y-3 text-xs text-brand-dark/80">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                    <span>Main Campus, Knowledge Park Road, Hyderabad · Mon–Sat (9:00 AM – 4:30 PM)</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-brand-accent shrink-0" />
                    <span className="font-mono">{cms.contactPhone}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-brand-accent shrink-0" />
                    <span className="font-mono">{cms.contactEmail}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6">
                <h3 className="text-lg font-bold text-brand-dark mb-3">Quick Admissions Inquiry</h3>
                {submitSuccess && (
                  <div className="mb-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800">
                    {submitSuccess}
                  </div>
                )}
                {submitError && (
                  <div className="mb-3 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                    {submitError}
                  </div>
                )}
                <form onSubmit={handleInquirySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    placeholder="Student Name"
                    className="rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                  <input
                    type="text"
                    required
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    placeholder="Guardian Name"
                    className="rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone (+91-...)"
                    className="rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address"
                    className="rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                  <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <div className="w-full sm:flex-1 min-w-0">
                      <MinimalSelect
                        label="Target Grade"
                        value={form.targetGrade}
                        onChange={(v) => setForm({ ...form, targetGrade: v })}
                        options={GRADE_OPTIONS}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto shrink-0 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Submit Inquiry'}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </motion.div>
        )}

        {currentPath === '/about' && <AboutSection />}

        {(currentPath === '/academics' || currentPath === '/academics/programs') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="space-y-14"
          >
            {/* 1. Hero + Stats */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
                  CURRICULUM &amp; STREAMS
                </div>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tighter leading-[1.05] text-brand-dark">
                  A journey of learning. A future of possibilities.
                </h1>
                <p className="text-sm md:text-base leading-relaxed text-brand-dark/70 max-w-2xl">
                  From foundational learning to specialized academic pathways, every stage prepares
                  students for their next achievement.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#progression"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-blue-rich"
                  >
                    Explore programs
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <span className="rounded-full border border-brand-dark/12 bg-surface-card px-4 py-2.5 text-xs font-mono text-brand-dark/75">
                    Classes 1–12 · Four academic stages
                  </span>
                </div>

                {/* 3-Stat Strip */}
                <div className="grid grid-cols-3 gap-3 pt-3">
                  {[
                    { val: '01–12', label: 'Class levels' },
                    { val: '04', label: 'Learning stages' },
                    { val: '05', label: 'Intermediate streams' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl bg-surface-tint p-4">
                      <div className="text-xl sm:text-2xl font-bold font-mono text-brand-accent">
                        {s.val}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-brand-dark/70">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 overflow-hidden rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-2">
                <img
                  src={academicsImg}
                  alt="K-12 academic progression illustration"
                  className="w-full h-auto rounded-[1.35rem] object-cover"
                />
              </div>
            </section>

            {/* 2. Academic Progression */}
            <section id="progression" className="space-y-6">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  ACADEMIC PROGRESSION
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Every stage has a purpose.
                </h2>
                <p className="mt-2 text-sm text-brand-dark/70 max-w-2xl">
                  A structured academic pathway designed to develop knowledge, confidence, practical
                  skills, and independent thinking.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  {
                    code: '01 · GRADES 1–5',
                    tag: 'FOUNDATION',
                    title: 'Primary School',
                    desc: 'Building strong foundations through literacy, numeracy, phonics support, and competency-based learning.',
                    items: ['Activity rubrics', 'Health & allergy records', 'Parent daily updates'],
                  },
                  {
                    code: '02 · GRADES 6–8',
                    tag: 'DISCOVERY',
                    title: 'Middle School',
                    desc: 'Encouraging curiosity through STEM exploration, humanities, practical activities, and continuous assessment.',
                    items: ['Labs & library', 'Continuous assessment', 'Clubs & house activities'],
                  },
                  {
                    code: '03 · GRADES 9–10',
                    tag: 'PREPARATION',
                    title: 'High School',
                    desc: 'Strengthening subject mastery through board-oriented preparation, attendance monitoring, and academic guidance.',
                    items: ['Board exam preparation', 'Attendance monitoring', 'Counselor support'],
                  },
                  {
                    code: '04 · GRADES 11–12',
                    tag: 'SPECIALIZATION',
                    title: 'Intermediate',
                    desc: 'Focused subject pathways, practical laboratory learning, board preparation, and career-oriented guidance.',
                    items: ['Specialized streams', 'Practical lab batches', 'Career readiness'],
                  },
                ].map((st) => (
                  <div
                    key={st.code}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono text-brand-dark">
                        {st.code}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-brand-accent font-bold">
                        {st.tag}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-brand-dark">{st.title}</h3>
                    <p className="text-sm text-brand-dark/70 leading-relaxed">{st.desc}</p>
                    <ul className="pt-2 space-y-1.5">
                      {st.items.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs text-brand-dark/80">
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-accent shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Intermediate Streams */}
            <section className="space-y-6">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  INTERMEDIATE · GRADES 11–12
                </div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
                  Choose your path. Build your future.
                </h2>
                <p className="mt-2 text-sm text-brand-dark/70 max-w-2xl">
                  Explore specialized streams that align with different academic interests and future
                  career pathways.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { code: 'MPC', title: 'Mathematics, Physics & Chemistry' },
                  { code: 'BiPC', title: 'Biology, Physics & Chemistry' },
                  { code: 'CEC', title: 'Civics, Economics & Commerce' },
                  { code: 'MEC', title: 'Mathematics, Economics & Commerce' },
                  { code: 'Humanities', title: 'Humanities and social sciences' },
                ].map((stream) => (
                  <div
                    key={stream.code}
                    className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-mono font-bold text-brand-dark">
                        {stream.code}
                      </span>
                      <p className="mt-3 text-xs leading-relaxed text-brand-dark/75">
                        {stream.title}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[11px] font-mono text-brand-dark/55">
                Stream availability and subject combinations should be confirmed by the school.
              </p>
            </section>

            {/* 4. Slate CTA + Next Step */}
            <section className="space-y-4">
              <div className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-8 text-white border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight">
                    Your next chapter starts here.
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-white/75">
                    Discover admission opportunities and find the right academic pathway.
                  </p>
                </div>
                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-5 py-2.5 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90 shrink-0"
                >
                  Inquire for Admissions
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="rounded-[1.5rem] bg-surface-tint p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-lg font-bold text-brand-dark">
                    Ready to take the next step?
                  </h4>
                  <p className="mt-0.5 text-xs text-brand-dark/70">
                    Connect with our admissions team to learn more about academic programs.
                  </p>
                </div>
                <Link
                  to="/admissions"
                  className="rounded-full bg-brand-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-rich shrink-0"
                >
                  Explore Admissions
                </Link>
              </div>
            </section>
          </motion.div>
        )}

        {currentPath === '/pricing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="space-y-8"
          >
            <div className="max-w-2xl">
              <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                Transparent SaaS Subscriptions
              </div>
              <h1 className="mt-1 text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
                Plans built for every school size.
              </h1>
              <p className="mt-3 text-sm text-brand-dark/70">
                Simple monthly or annual per-campus subscriptions with zero hidden hardware fees and
                all 5 role portals included.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-[1.75rem] p-6 sm:p-7 flex flex-col justify-between border ${
                    plan.featured
                      ? 'bg-surface-obsidian text-white border-white/15'
                      : 'bg-surface-card text-brand-dark border-brand-dark/10'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-wider ${
                          plan.featured ? 'text-accent-dark-ui' : 'text-brand-accent'
                        }`}
                      >
                        {plan.limit}
                      </span>
                      {plan.featured && (
                        <span className="rounded-full bg-accent-dark-ui px-2.5 py-0.5 text-[10px] font-mono font-bold text-brand-dark">
                          Recommended
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-xl font-bold">{plan.name}</h2>
                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-4xl font-bold tracking-tight">
                        {plan.price}
                      </span>
                      <span
                        className={`text-xs font-mono ${
                          plan.featured ? 'text-white/65' : 'text-brand-dark/55'
                        }`}
                      >
                        {plan.period}
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        plan.featured ? 'text-white/75' : 'text-brand-dark/70'
                      }`}
                    >
                      {plan.desc}
                    </p>

                    <ul className="mt-5 space-y-2">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs">
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              plan.featured ? 'text-accent-dark-ui' : 'text-brand-accent'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/admissions"
                    className={`mt-7 w-full text-center rounded-full px-5 py-3 text-xs font-bold transition-opacity hover:opacity-90 ${
                      plan.featured
                        ? 'bg-accent-dark-ui text-brand-dark'
                        : 'bg-brand-accent text-white'
                    }`}
                  >
                    Start Subscription Demo
                  </Link>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPath === '/faculty' && <FacultySection />}

        {currentPath === '/admissions' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                Admissions 2026–27
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tighter text-brand-dark">
                Begin your child’s campus journey.
              </h1>
              <p className="text-sm leading-relaxed text-brand-dark/70">
                Submit an inquiry for Classes 1–12. Your request is saved directly into our MongoDB
                Admissions Desk for counselor follow-up.
              </p>
              <div className="overflow-hidden rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-2">
                <img
                  src={admissionsImg}
                  alt="Admissions counselor welcoming parents and student"
                  className="w-full h-auto rounded-[1.2rem] object-cover"
                />
              </div>
              <div className="rounded-2xl bg-surface-tint p-5 space-y-1.5 text-xs text-brand-dark/80">
                <div className="font-bold text-brand-dark">Main Campus Admissions Desk</div>
                <div>{cms.contactPhone} · Mon – Sat (09:00 AM – 04:30 PM IST)</div>
                <div className="font-mono text-brand-accent">{cms.contactEmail}</div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8">
              <h2 className="text-xl font-bold text-brand-dark mb-4">Admissions Inquiry Form</h2>

              {submitSuccess && (
                <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                  {submitSuccess}
                </div>
              )}
              {submitError && (
                <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                      Student Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.studentName}
                      onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                      placeholder="Aarav Verma"
                      className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                      Guardian Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.guardianName}
                      onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                      placeholder="Priya Verma"
                      className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91-9876543210"
                      className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="guardian@example.com"
                      className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                      Target Grade (1–12)
                    </label>
                    <MinimalSelect
                      label="Target Grade"
                      value={form.targetGrade}
                      onChange={(v) => setForm({ ...form, targetGrade: v })}
                      options={GRADE_OPTIONS}
                    />
                  </div>
                  {form.targetGrade >= 11 && (
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                        Intermediate Stream
                      </label>
                      <MinimalSelect
                        label="Stream"
                        value={form.stream}
                        onChange={(v) => setForm({ ...form, stream: v })}
                        options={STREAM_OPTIONS}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1">
                    Notes / Questions (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Transport route, scholarship inquiry, or preferred tour date..."
                    className="w-full rounded-xl border border-brand-dark/12 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-brand-accent px-5 py-3 text-xs font-bold text-white hover:bg-blue-rich disabled:opacity-60"
                >
                  {submitting ? 'Submitting Inquiry...' : 'Submit Admissions Inquiry'}
                </button>
              </form>
            </div>
          </motion.div>
        )}
    </>
  );
}
