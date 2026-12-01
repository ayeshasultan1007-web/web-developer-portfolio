import { Database, Globe, Server } from 'lucide-react';
import type { Profile } from '../../types/portfolio';

interface AboutSectionProps {
  profile: Profile;
}

const FOCUS_AREAS = [
  {
    icon: Globe,
    title: 'Frontend Engineering',
    description:
      'Building clean, accessible, responsive user interfaces with semantic HTML, modern CSS, JavaScript, and React.',
  },
  {
    icon: Server,
    title: 'Backend & APIs',
    description:
      'Designing structured server-side logic, RESTful endpoints, and reliable application workflows using Python and Flask.',
  },
  {
    icon: Database,
    title: 'Database Architecture',
    description:
      'Modeling persistent application data and authentication flows across SQLite, Firebase, and Cloud Firestore.',
  },
];

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section id="about" className="border-y border-slate-800/90 bg-[#0B1120] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Narrative */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-blue-400">About Me</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Crafting practical, user-friendly web experiences
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-300 whitespace-pre-line tracking-[0.005em]">
              {profile.aboutDescription}
            </p>
          </div>

          {/* Web Development Pillars */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
            {FOCUS_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <div
                  key={area.title}
                  className="flex items-start gap-4 rounded-xl border border-slate-800 bg-[#111827] p-6 transition-colors hover:border-blue-500/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {area.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {area.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
