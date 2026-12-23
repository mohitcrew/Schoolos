import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  ShieldCheck,
  HeartHandshake,
  Lightbulb,
  Users,
  TrendingUp,
  Compass,
  Award,
  Sparkles,
} from 'lucide-react';
import heroCampusImg from '../assets/hero-campus.jpg';

const CORE_VALUES = [
  { icon: BookOpen, title: 'Knowledge', desc: 'Encouraging curiosity and lifelong learning.' },
  { icon: ShieldCheck, title: 'Integrity', desc: 'Practising honesty and responsibility.' },
  { icon: HeartHandshake, title: 'Respect', desc: 'Valuing every individual and perspective.' },
  { icon: Lightbulb, title: 'Innovation', desc: 'Welcoming creativity and new ideas.' },
  { icon: Users, title: 'Responsibility', desc: 'Building safe and supportive communities.' },
  { icon: TrendingUp, title: 'Growth', desc: 'Developing potential at every stage.' },
];

const LEARNING_EXPERIENCE = [
  {
    icon: Compass,
    title: 'Experiential learning',
    desc: 'Connecting concepts with practical activities.',
  },
  {
    icon: BookOpen,
    title: 'Academic development',
    desc: 'Building knowledge through structured learning.',
  },
  {
    icon: Award,
    title: 'Co-curricular growth',
    desc: 'Encouraging creativity, sports, and teamwork.',
  },
  {
    icon: HeartHandshake,
    title: 'Student wellbeing',
    desc: 'Supporting confidence, inclusion, and personal development.',
  },
];

const JOURNEY_STAGES = [
  { range: '01–05', label: 'Primary' },
  { range: '06–08', label: 'Middle School' },
  { range: '09–10', label: 'High School' },
  { range: '11–12', label: 'Intermediate' },
];

export default function AboutSection() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="space-y-16"
    >
      {/* 01. Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
            <Sparkles className="h-3.5 w-3.5 text-blue-sky" />
            ABOUT OUR SCHOOL
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tighter leading-[1.05] text-brand-dark">
            Shaping minds. Inspiring possibilities. Building futures.
          </h1>
          <p className="text-sm md:text-base leading-relaxed text-brand-dark/70">
            Education is more than academic achievement. It is about nurturing curiosity, developing
            character, and preparing every student to approach the future with confidence.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#who-we-are"
              className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-blue-rich"
            >
              Discover Our Story
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <span className="text-xs font-mono text-brand-dark/60">
              Our vision · Our mission · Our values
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-2">
          <img
            src={heroCampusImg}
            alt="Students and educators collaborating at SchoolOS"
            className="w-full h-auto rounded-[1.35rem] object-cover"
          />
        </div>
      </section>

      {/* 02. Who We Are */}
      <section
        id="who-we-are"
        className="rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-9 space-y-4"
      >
        <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
          WHO WE ARE
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
          An environment where every learner matters.
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm leading-relaxed text-brand-dark/75">
          <p>
            SchoolOS brings together students, educators, parents, and school leadership around a
            shared commitment to meaningful education.
          </p>
          <p>
            Our educational approach focuses on strong academic foundations, practical
            understanding, personal development, and a supportive learning environment. From the
            early years to senior secondary education, we aim to help students grow into confident,
            responsible, and independent learners.
          </p>
        </div>
      </section>

      {/* 03. Vision & Mission */}
      <section className="space-y-6">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            OUR PURPOSE
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            The principles behind our journey.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-[1.5rem] bg-surface-obsidian p-6 sm:p-8 text-white border border-white/15 space-y-3">
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              Our Vision
            </span>
            <p className="text-sm sm:text-base leading-relaxed text-white/90">
              To create an inspiring educational environment where every learner can discover their
              strengths, pursue knowledge, and develop the confidence to contribute positively to
              society.
            </p>
          </div>

          <div className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8 space-y-3">
            <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
              Our Mission
            </span>
            <p className="text-sm sm:text-base leading-relaxed text-brand-dark/80">
              To provide meaningful, inclusive, and student-centred education through dedicated
              teaching, practical learning experiences, responsible guidance, and strong partnerships
              with families.
            </p>
          </div>
        </div>
      </section>

      {/* 04. Core Values */}
      <section className="space-y-6">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            WHAT WE STAND FOR
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Values that shape character.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORE_VALUES.map((v) => (
            <div
              key={v.title}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-2.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                <v.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-brand-dark">{v.title}</h3>
              <p className="text-xs leading-relaxed text-brand-dark/70">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 05. Learning Experience */}
      <section className="space-y-6">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            THE LEARNING EXPERIENCE
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Learning that goes beyond the classroom.
          </h2>
          <p className="mt-2 text-sm text-brand-dark/70 max-w-2xl">
            We believe education should connect classroom knowledge with real-world understanding
            and personal growth.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARNING_EXPERIENCE.map((item) => (
            <div key={item.title} className="rounded-[1.5rem] bg-surface-tint p-5 space-y-2.5">
              <item.icon className="h-5 w-5 text-brand-accent" />
              <h3 className="text-sm font-bold text-brand-dark">{item.title}</h3>
              <p className="text-xs leading-relaxed text-brand-dark/70">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 06. Leadership */}
      <section className="rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            LEADERSHIP &amp; GUIDANCE
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Guided by educators. Inspired by possibility.
          </h2>
          <p className="text-sm leading-relaxed text-brand-dark/70">
            Strong academic leadership and committed educators help create a consistent, supportive
            learning experience for every student.
          </p>
          <div className="pt-2">
            <Link
              to="/faculty"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline"
            >
              Meet Our Faculty
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-surface-tint p-5 space-y-3">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-full bg-brand-accent text-white flex items-center justify-center font-bold text-sm shrink-0">
              DK
            </div>
            <div>
              <div className="text-base font-bold text-brand-dark">Dr. Kavitha Menon</div>
              <div className="text-xs font-semibold text-brand-accent">
                Principal &amp; Academic Director
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-brand-dark/75">
            Providing academic direction, supporting educational quality, and encouraging a culture
            of continuous improvement.
          </p>
        </div>
      </section>

      {/* 07. Academic Journey */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
              OUR ACADEMIC JOURNEY
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
              One learning journey. Multiple opportunities.
            </h2>
            <p className="mt-1 text-sm text-brand-dark/70">
              Our academic framework supports students from foundational education through
              specialized senior secondary pathways.
            </p>
          </div>
          <Link
            to="/academics"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline shrink-0"
          >
            Explore Academics
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_STAGES.map((st) => (
            <div
              key={st.range}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5"
            >
              <div className="text-2xl font-bold font-mono text-brand-accent">{st.range}</div>
              <div className="mt-1 text-sm font-bold text-brand-dark">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 08. Admissions CTA */}
      <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-9 text-white border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
            YOUR FUTURE STARTS HERE
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Every great journey begins with a first step.
          </h3>
          <p className="text-xs sm:text-sm text-white/75 max-w-xl">
            Discover our academic programs, explore the learning environment, and take the next step
            towards admission.
          </p>
        </div>
        <Link
          to="/admissions"
          className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-6 py-3 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90 shrink-0"
        >
          Explore Admissions
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    </motion.div>
  );
}
