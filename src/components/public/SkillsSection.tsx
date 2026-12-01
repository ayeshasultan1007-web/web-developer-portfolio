import type { Skill } from '../../types/portfolio';
import { getSkillIcon } from '../../utils/iconMap';

interface SkillsSectionProps {
  skills: Skill[];
  loading: boolean;
}

export function SkillsSection({ skills, loading }: SkillsSectionProps) {
  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const categories = Object.keys(grouped);

  return (
    <section id="skills" className="bg-[#070B14] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-400">Technical Skills</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
            Technologies &amp; tools I build with
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Focused on full-stack web development across modern interfaces, backend APIs, and databases.
          </p>
        </div>

        {loading && skills.length === 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-44 animate-pulse rounded-2xl border border-slate-800 bg-[#111827] p-6"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-slate-800 bg-[#111827] p-10 text-center">
            <p className="text-sm text-slate-400">
              No skills added yet. Manage skills from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {categories.map((category) => (
              <div
                key={category}
                className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-7 transition-colors hover:border-blue-500/40"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <h3 className="font-display text-lg font-semibold text-white">{category}</h3>
                  <span className="text-xs font-medium text-slate-400 tabular-nums">
                    {grouped[category].length}{' '}
                    {grouped[category].length === 1 ? 'skill' : 'skills'}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-2">
                  {grouped[category].map((skill) => {
                    const Icon = getSkillIcon(skill.icon);
                    return (
                      <div
                        key={skill.id}
                        className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0B1120] px-3.5 py-3 transition-colors hover:border-blue-500/40 hover:bg-[#162033]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111827] border border-slate-700/80 text-blue-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-medium text-slate-200 truncate">
                          {skill.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
