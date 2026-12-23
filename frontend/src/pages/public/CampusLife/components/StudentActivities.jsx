import { motion, useReducedMotion } from 'framer-motion';
import { Cpu, Music, HeartHandshake, Trophy } from 'lucide-react';
import { STUDENT_ACTIVITIES } from '../data/campusLifeData';

const ACTIVITY_ICONS = {
  'stem-robotics': Cpu,
  'cultural-celebrations': Music,
  'student-mentorship': HeartHandshake,
  'sports-athletics': Trophy,
};

export default function StudentActivities() {
  const prefersReduced = useReducedMotion();
  const [stem, cultural, mentorship, sports] = STUDENT_ACTIVITIES;

  const renderCard = (act, className = '', dark = false) => {
    const Icon = ACTIVITY_ICONS[act.id];
    return (
      <motion.div
        key={act.id}
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`group rounded-[1.5rem] overflow-hidden border transition-colors ${
          dark
            ? 'bg-surface-obsidian text-white border-white/15'
            : 'bg-surface-card text-brand-dark border-brand-dark/10 hover:border-brand-accent/40'
        } ${className}`}
      >
        <div className="p-6 flex flex-col justify-between h-full gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-wider ${
                  dark ? 'bg-white/10 text-accent-dark-ui' : 'bg-accent-soft text-brand-dark'
                }`}
              >
                {act.tag}
              </span>
              <Icon className={`h-4 w-4 ${dark ? 'text-accent-dark-ui' : 'text-brand-accent'}`} />
            </div>
            <h3 className="text-xl font-bold tracking-tight">{act.title}</h3>
            <p className={`text-xs sm:text-sm leading-relaxed ${dark ? 'text-white/75' : 'text-brand-dark/70'}`}>
              {act.description}
            </p>
          </div>

          {act.image && (
            <div className="overflow-hidden rounded-xl bg-surface-tint">
              <img
                src={act.image}
                alt={act.alt}
                loading="lazy"
                className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <section id="activities" className="space-y-6">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
          EXPLORE YOUR PASSIONS
        </div>
        <h2 className="mt-1 text-2xl sm:text-4xl font-bold tracking-tight text-brand-dark">
          Find your passion. Make your mark.
        </h2>
      </div>

      {/* Editorial Asymmetric Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {renderCard(stem, 'lg:col-span-7', true)}
        <div className="lg:col-span-5 grid grid-cols-1 gap-5">
          {renderCard(cultural)}
          {renderCard(mentorship)}
        </div>
        {renderCard(sports, 'lg:col-span-12')}
      </div>
    </section>
  );
}
