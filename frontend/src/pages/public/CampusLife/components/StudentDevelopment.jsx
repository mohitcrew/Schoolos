import { ShieldCheck, Users, Lightbulb, Compass } from 'lucide-react';
import { DEVELOPMENT_PILLARS } from '../data/campusLifeData';

const PILLAR_ICONS = [ShieldCheck, Users, Lightbulb, Compass];

export default function StudentDevelopment() {
  return (
    <section className="space-y-6">
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
          GROWING TOGETHER
        </div>
        <h2 className="mt-1 text-2xl sm:text-4xl font-bold tracking-tight text-brand-dark">
          More than skills. Building character.
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEVELOPMENT_PILLARS.map((pillar, idx) => {
          const Icon = PILLAR_ICONS[idx];
          return (
            <div
              key={pillar.title}
              className="rounded-[1.5rem] bg-surface-tint p-6 space-y-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-card text-brand-accent">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-brand-dark">{pillar.title}</h3>
              <p className="text-xs leading-relaxed text-brand-dark/70">{pillar.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
