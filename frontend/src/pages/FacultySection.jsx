import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search, Award, HeartHandshake, GraduationCap, ShieldCheck } from 'lucide-react';

const LEADERS = [
  {
    id: 'kavitha-menon',
    initials: 'DK',
    kicker: 'PRINCIPAL',
    name: 'Dr. Kavitha Menon',
    role: 'Principal & Academic Director',
    exp: '18+ Years',
    focus: 'Curriculum & Governance',
    bio: 'Leads Class 1–12 academic quality, board compliance, and campus safeguarding.',
    tag: 'Academic leadership',
  },
  {
    id: 'arjun-malhotra',
    initials: 'PA',
    kicker: 'INTERMEDIATE SCIENCES',
    name: 'Prof. Arjun Malhotra',
    role: 'Head of Intermediate Sciences (MPC)',
    exp: '12+ Years',
    focus: 'Physics & Applied Mathematics',
    bio: 'Mentors Grade 11–12 MPC cohorts through structured practicals, subject guidance, and academic remediation.',
    tag: 'Science education',
  },
  {
    id: 'ananya-deshpande',
    initials: 'DA',
    kicker: 'PRIMARY EDUCATION',
    name: 'Dr. Ananya Deshpande',
    role: 'Lead — Primary & Safeguarding',
    exp: '10+ Years',
    focus: 'Child Psychology & Literacy',
    bio: 'Oversees early-grade competency rubrics, inclusive learning practices, and parent engagement.',
    tag: 'Primary education',
  },
];

const FACULTY_DIRECTORY = [
  {
    id: 'sneha-iyer',
    initials: 'SI',
    name: 'Dr. Sneha Iyer',
    designation: 'Department Head — Biological Sciences',
    department: 'Science',
    grades: 'Grades 9–12 (BiPC)',
    exp: '11+ Years',
  },
  {
    id: 'vikram-chatterjee',
    initials: 'VC',
    name: 'Prof. Vikram Chatterjee',
    designation: 'Senior Mathematics Faculty',
    department: 'Mathematics',
    grades: 'Grades 10–12 (MPC / MEC)',
    exp: '9+ Years',
  },
  {
    id: 'meera-sundaram',
    initials: 'MS',
    name: 'Meera Sundaram',
    designation: 'Head of Languages & Literature',
    department: 'Languages',
    grades: 'Grades 6–12',
    exp: '10+ Years',
  },
  {
    id: 'rohan-bhatt',
    initials: 'RB',
    name: 'Rohan Bhatt',
    designation: 'Commerce & Economics Mentor',
    department: 'Humanities',
    grades: 'Grades 11–12 (CEC / MEC)',
    exp: '8+ Years',
  },
  {
    id: 'lakshmi-nair',
    initials: 'LN',
    name: 'Lakshmi Nair',
    designation: 'Primary Literacy & Phonics Specialist',
    department: 'Primary & Counseling',
    grades: 'Grades 1–5',
    exp: '9+ Years',
  },
  {
    id: 'farhan-ali',
    initials: 'FA',
    name: 'Farhan Ali',
    designation: 'Student Counselor & Safeguarding Mentor',
    department: 'Primary & Counseling',
    grades: 'Grades 1–12',
    exp: '7+ Years',
  },
];

const DEPARTMENTS = ['ALL', 'Science', 'Mathematics', 'Languages', 'Humanities', 'Primary & Counseling'];

const APPROACH_PILLARS = [
  {
    icon: Award,
    title: 'Academic Excellence',
    desc: 'Thoughtful curriculum and meaningful learning.',
  },
  {
    icon: HeartHandshake,
    title: 'Student Wellbeing',
    desc: 'A supportive and inclusive environment.',
  },
  {
    icon: GraduationCap,
    title: 'Mentorship',
    desc: 'Guidance that encourages student growth.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe Learning',
    desc: 'Responsible academic and campus practices.',
  },
];

export default function FacultySection() {
  const [department, setDepartment] = useState('ALL');
  const [search, setSearch] = useState('');

  const filteredFaculty = useMemo(() => {
    return FACULTY_DIRECTORY.filter((f) => {
      const matchDept = department === 'ALL' || f.department === department;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [department, search]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="space-y-14"
    >
      {/* 1. Faculty Hero + Stats */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
            ACADEMIC LEADERSHIP
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tighter leading-[1.05] text-brand-dark">
            Meet the people who inspire excellence.
          </h1>
          <p className="text-sm md:text-base leading-relaxed text-brand-dark/70">
            Dedicated educators, experienced academic leaders, and mentors committed to helping
            every student discover their potential.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
          {[
            { val: '01–12', label: 'Academic coverage' },
            { val: '3', label: 'Featured leaders' },
            { val: '40+', label: 'Combined experience*' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-surface-tint p-5">
              <div className="text-2xl sm:text-3xl font-bold font-mono text-brand-accent">
                {stat.val}
              </div>
              <div className="mt-1 text-xs font-medium text-brand-dark/75">{stat.label}</div>
            </div>
          ))}
        </div>
        <p className="text-[11px] font-mono text-brand-dark/50">
          *Based on the supplied individual experience figures.
        </p>
      </section>

      {/* 2. Meet Our Leaders */}
      <section className="space-y-6">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            MEET OUR LEADERS
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Academic Leadership
          </h2>
          <p className="mt-2 text-sm text-brand-dark/70 max-w-2xl">
            Strong educational leadership shapes a meaningful learning experience. Meet the people
            guiding our academic vision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LEADERS.map((l) => (
            <div
              key={l.id}
              className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-12 w-12 rounded-full bg-brand-accent text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {l.initials}
                  </div>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
                    {l.kicker}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-brand-dark">{l.name}</h3>
                  <div className="text-xs font-semibold text-brand-accent mt-0.5">{l.role}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono text-brand-dark/65">
                    <span className="rounded-full bg-surface-tint px-2.5 py-0.5">{l.exp}</span>
                    <span className="rounded-full bg-surface-tint px-2.5 py-0.5">{l.focus}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/70">{l.bio}</p>
              </div>

              <div className="pt-3 border-t border-brand-dark/8 text-[11px] font-mono text-brand-dark/55">
                {l.tag}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Searchable Department-Wise Faculty Directory */}
      <section className="space-y-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            FACULTY &amp; MENTORS DIRECTORY
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Department Specialists &amp; Mentors
          </h2>
        </div>

        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-brand-dark/40 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by faculty name, subject, or department..."
              className="w-full rounded-2xl border border-brand-dark/10 bg-surface-card pl-11 pr-4 py-2.5 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div className="flex flex-nowrap overflow-x-auto pb-1 lg:flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => {
              const active = department === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDepartment(dept)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-brand-accent text-white'
                      : 'border border-brand-dark/10 bg-surface-card text-brand-dark/70 hover:text-brand-dark'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFaculty.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-8 text-center text-xs text-brand-dark/60">
              No faculty members match your search.
            </div>
          ) : (
            filteredFaculty.map((f) => (
              <div
                key={f.id}
                className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 flex items-start gap-3.5"
              >
                <div className="h-10 w-10 rounded-full bg-surface-tint text-brand-accent flex items-center justify-center font-bold text-xs shrink-0">
                  {f.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-brand-dark truncate">{f.name}</div>
                  <div className="text-xs text-brand-accent font-medium mt-0.5">{f.designation}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono text-brand-dark/60">
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-brand-dark">
                      {f.department}
                    </span>
                    <span className="rounded-full bg-surface-tint px-2.5 py-0.5">{f.grades}</span>
                    <span className="rounded-full bg-surface-tint px-2.5 py-0.5">{f.exp}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 4. Our Educational Approach */}
      <section className="space-y-5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
            OUR EDUCATIONAL APPROACH
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
            Leadership that makes a difference.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {APPROACH_PILLARS.map((p) => (
            <div
              key={p.title}
              className="rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-5 space-y-2.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-brand-accent">
                <p.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-brand-dark">{p.title}</h3>
              <p className="text-xs leading-relaxed text-brand-dark/70">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Faculty CTA */}
      <section className="rounded-[1.75rem] bg-surface-obsidian p-6 sm:p-8 text-white border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
            JOIN OUR LEARNING COMMUNITY
          </div>
          <h3 className="mt-1 text-2xl font-bold tracking-tight">
            Great educators create brighter futures.
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-white/75 max-w-xl">
            Discover our academic programs and the learning opportunities available to students.
          </p>
        </div>
        <Link
          to="/academics"
          className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-5 py-2.5 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90 shrink-0"
        >
          Explore Academics
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </motion.div>
  );
}
