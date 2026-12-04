import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { contactInfo } from '../data/portfolioData';
import { Menu, X, ArrowUpRight, FileDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  const navLinks = [
    { id: 'about', label: t.nav.about },
    { id: 'skills', label: t.nav.skills },
    { id: 'projects', label: t.nav.projects },
    { id: 'education', label: t.nav.education },
    { id: 'contact', label: t.nav.contact },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = ['about', 'skills', 'projects', 'education', 'contact'];
      const scrollPosition = window.scrollY + 140;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            return;
          }
        }
      }

      if (window.scrollY < 200) {
        setActiveSection('hero');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 72;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] py-3.5'
          : 'bg-white/85 backdrop-blur-sm py-5'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-zinc-950 focus:text-white focus:text-xs focus:font-medium"
      >
        {t.nav.skipToContent}
      </a>

      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between">
          <a
            href="#hero"
            onClick={(e) => scrollToSection(e, 'hero')}
            className="group flex items-center gap-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 select-none"
            aria-label={t.nav.homeAria}
          >
            <span className="font-sans font-bold text-lg sm:text-xl tracking-tight text-zinc-950 transition-opacity group-hover:opacity-80">
              Javohirbek Maxmutov<span className="text-zinc-500 group-hover:text-zinc-950 transition-colors">.</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-6">
            <nav aria-label="Main navigation" className="flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => scrollToSection(e, link.id)}
                    className={`nav-link-underline text-[13px] font-medium tracking-tight transition-colors py-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-4 ${
                      isActive ? 'text-zinc-950 active' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 pl-3 border-l border-zinc-200">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={t.nav.switchLangAria}
                className="text-[11px] font-mono tracking-wider px-2.5 py-1.5 rounded-md text-zinc-600 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 transition-colors"
                title={t.nav.switchLangAria}
              >
                <span className={language === 'uz' ? 'font-bold text-zinc-950' : 'text-zinc-500'}>UZ</span>
                <span className="text-zinc-400 mx-1">/</span>
                <span className={language === 'en' ? 'font-bold text-zinc-950' : 'text-zinc-500'}>EN</span>
              </button>

              <a
                href={contactInfo.cvUrl}
                download="Javohirbek_Maxmutov_CV.pdf"
                className="btn-outline text-xs font-medium tracking-tight px-3.5 py-2 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>CV</span>
              </a>

              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="btn-dark text-xs sm:text-[13px] font-medium tracking-tight px-4 sm:px-5 py-2 inline-flex items-center gap-1.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 active:scale-95"
              >
                <span>{t.nav.talkBtn}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t.nav.switchLangAria}
              className="text-[11px] font-mono px-2.5 py-1.5 rounded-full border border-zinc-300 text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 active:bg-zinc-100"
            >
              {language.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={t.nav.toggleMenuAria}
              aria-expanded={mobileMenuOpen}
              className="w-10 h-10 rounded-full border border-zinc-300 flex items-center justify-center text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 active:bg-zinc-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-zinc-200/80 px-6 pt-3 pb-6 space-y-3 animate-fade-in shadow-lg">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => scrollToSection(e, link.id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-zinc-200 grid grid-cols-2 gap-2">
            <a
              href={contactInfo.cvUrl}
              download="Javohirbek_Maxmutov_CV.pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-outline min-h-[44px] flex items-center justify-center gap-1.5 text-sm font-medium active:scale-[0.98]"
            >
              <FileDown className="w-4 h-4" />
              <span>{t.nav.downloadCv}</span>
            </a>

            <a
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="btn-dark min-h-[44px] flex items-center justify-center gap-1.5 text-sm font-medium shadow-sm active:scale-[0.98]"
            >
              <span>{t.nav.talkBtn}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
