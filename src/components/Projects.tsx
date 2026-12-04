import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Github, ArrowUpRight, Layers, FileText, Info } from 'lucide-react';

export const Projects: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="projects" className="py-24 sm:py-28 bg-zinc-50/70 border-t border-zinc-200/80">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="mb-12 sm:mb-14">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-2">
            {t.projects.tag}
          </span>
          <h2 className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl text-zinc-950 tracking-tight mb-2">
            {t.projects.title}
          </h2>
          <p className="text-zinc-600 text-sm">
            {t.projects.subtitle}
          </p>
        </div>

        <div className="divide-y divide-zinc-200">
          {t.projects.items.map((project, index) => (
            <article key={project.id} className="py-8 sm:py-10 first:pt-0 last:pb-0 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-mono text-zinc-600">0{index + 1} /</span>
                    <h3 className="font-sans font-bold text-xl sm:text-2xl text-zinc-950 tracking-tight">
                      {project.title}
                    </h3>
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white border border-zinc-200 text-zinc-700">
                      {project.category}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-zinc-800">{project.tagline}</p>
                </div>

                <div className="flex items-center gap-2">
                  {project.isDemoAvailable && project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-dark text-xs font-medium px-4 py-2 inline-flex items-center gap-1.5 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
                    >
                      <span>{t.projects.viewDemo}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline text-xs font-medium px-3.5 py-2 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>
                        {project.repoIsProfileFallback
                          ? t.projects.viewGithubProfile
                          : t.projects.viewGithubRepo}
                      </span>
                    </a>
                  )}
                </div>
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed max-w-3xl">
                {project.description}
              </p>

              {/* My Contribution + Visual Structure Card */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
                <div className="md:col-span-7 p-4 rounded-xl bg-white border border-zinc-200/80 space-y-2.5">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-600 block mb-1">
                      {t.projects.contributionLabel}
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed">
                      {project.myContribution}
                    </p>
                  </div>

                  {project.stackNote && (
                    <div className="pt-2 border-t border-zinc-100 flex items-start gap-2 text-xs text-zinc-600">
                      <Info className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                      <span>{project.stackNote}</span>
                    </div>
                  )}

                  <div className="pt-1 flex items-center gap-1.5 text-[11px] font-mono text-zinc-600">
                    <FileText className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span>{project.readmeStatus}</span>
                  </div>
                </div>

                {/* Clean UI / Architecture Preview Card */}
                <div className="md:col-span-5 p-4 rounded-xl bg-zinc-950 text-zinc-100 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{t.projects.previewLabel}</span>
                    </span>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-zinc-300 font-mono">
                    {project.previewHighlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-emerald-400 select-none">›</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded bg-zinc-100 border border-zinc-200/70 text-zinc-800 text-[11px] font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
