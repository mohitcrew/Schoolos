import { Compass, Sparkles, Award, Users } from 'lucide-react';
import { OVERVIEW_HIGHLIGHTS } from '../data/campusLifeData';

const ICONS = [Compass, Sparkles, Award, Users];

export default function StudentLifeOverview() {
  return (
    <section className="space-y-6 border-y border-brand-dark/10 py-10">
      <div className="max-w-2xl space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-dark">
          Every experience helps shape who they become.
        </h2>
        <p className="text-sm leading-relaxed text-brand-dark/70">
          Learning continues through teamwork, creative exploration, meaningful friendships, and
          opportunities to discover new strengths.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
        {OVERVIEW_HIGHLIGHTS.map((item, idx) => {
          const Icon = ICONS[idx];
          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-brand-accent">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-brand-dark">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-brand-dark/65">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
