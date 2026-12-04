import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SkillLevelKey } from '../types';

const tierAccentStyles: Record<SkillLevelKey, string> = {
  good: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  practiced: 'bg-zinc-100 text-zinc-900 border-zinc-300',
  learning: 'bg-amber-50 text-amber-900 border-amber-200',
};

export const Skills: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="skills" className="py-24 sm:py-28 bg-white border-t border-zinc-200/80">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="mb-12 sm:mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-2">
            {t.skills.tag}
          </span>
          <h2 className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl text-zinc-950 tracking-tight mb-2">
            {t.skills.title}
          </h2>
          <p className="text-zinc-600 text-sm">
            {t.skills.subtitle}
          </p>
        </div>

        {/* 3 Honest Skill Tiers */}
        <div className="divide-y divide-zinc-200">
          {t.skills.tiers.map((tier) => (
            <div
              key={tier.level}
              className="py-8 sm:py-10 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 items-start"
            >
              <div className="sm:col-span-4 space-y-2">
                <span
                  className={`inline-block text-[11px] font-mono font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full border ${tierAccentStyles[tier.level]}`}
                >
                  {tier.title}
                </span>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {tier.subtitle}
                </p>
              </div>

              <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tier.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80 hover:border-zinc-400 transition-colors"
                  >
                    <h3 className="text-sm font-semibold text-zinc-950 tracking-tight mb-1">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {skill.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 pt-6 border-t border-zinc-200/80 text-xs font-mono text-zinc-600">
          {t.skills.note}
        </p>
      </div>
    </section>
  );
};
