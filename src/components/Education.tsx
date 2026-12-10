import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { contactInfo } from '../data/portfolioData';
import { GraduationCap, Award, FileDown, MapPin, ArrowUpRight } from 'lucide-react';

export const Education: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="education" className="py-24 sm:py-28 bg-white border-t border-zinc-200/80">
      <div className="max-w-4xl mx-auto px-6 sm:px-8 space-y-16">
        {/* Education Block */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-2">
                {t.educationSection.tag}
              </span>
              <h2 className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl text-zinc-950 tracking-tight mb-2">
                {t.educationSection.title}
              </h2>
              <p className="text-zinc-600 text-sm">
                {t.educationSection.subtitle}
              </p>
            </div>

            <a
              href={contactInfo.cvUrl}
              download="Javohirbek_Maxmutov_CV.pdf"
              className="btn-dark text-xs sm:text-sm font-medium px-5 py-2.5 inline-flex items-center gap-2 self-start sm:self-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
            >
              <FileDown className="w-4 h-4" />
              <span>{t.educationSection.downloadCvBtn}</span>
            </a>
          </div>

          <div className="space-y-4">
            {t.educationSection.items.map((edu) => (
              <div
                key={edu.institution}
                className="p-6 sm:p-7 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-lg sm:text-xl text-zinc-950">
                        {edu.institution}
                      </h3>
                      <p className="text-sm font-medium text-zinc-700">{edu.degree}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-mono font-semibold text-zinc-900">
                      {edu.year}
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-zinc-200 text-xs font-mono text-zinc-600">
                      <MapPin className="w-3 h-3" />
                      <span>{edu.location}</span>
                    </span>
                  </div>
                </div>

                <p className="text-sm text-zinc-700 leading-relaxed">{edu.focus}</p>

                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  {edu.highlights.map((item) => (
                    <li
                      key={item}
                      className="p-3 rounded-xl bg-white border border-zinc-200/80 text-xs text-zinc-700 leading-relaxed"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Certificates Block */}
        <div id="certificates" className="pt-8 border-t border-zinc-200/80">
          <div className="mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-600 block mb-2">
              {t.educationSection.certTag}
            </span>
            <h3 className="font-sans font-extrabold text-xl sm:text-2xl text-zinc-950 tracking-tight">
              {t.educationSection.certTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {t.educationSection.certificates.map((cert) => (
              <div
                key={cert.issuer}
                className="p-5 sm:p-6 rounded-2xl bg-zinc-50/70 border border-zinc-200/80 hover:border-zinc-400 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white border border-zinc-200 text-zinc-900">
                      {cert.issuer}
                    </span>
                    <Award className="w-4 h-4 text-zinc-600" />
                  </div>
                  <h4 className="font-sans font-bold text-base sm:text-lg text-zinc-950">
                    {cert.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {cert.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-200/70 flex flex-wrap gap-2">
                  {cert.credentials.map((cred) => (
                    <a
                      key={`${cert.issuer}-${cred.url}-${cred.label}`}
                      href={cred.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline text-xs font-medium px-3.5 py-2 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
                    >
                      <span>{cred.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
