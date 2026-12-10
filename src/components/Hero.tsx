import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { HeroPortrait } from './HeroPortrait';

export const Hero: React.FC = () => {
  const { t } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({
      x: normX * 18,
      y: normY * 10,
    });
  };

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-center pt-24 sm:pt-28 pb-10 sm:pb-12 bg-white overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 w-full flex-1 flex flex-col justify-center items-center text-center relative z-10">
        <div
          className="w-full flex flex-col items-center cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setMouseOffset({ x: 0, y: 0 });
          }}
          onMouseMove={handleMouseMove}
        >
          {/* Top Greeting Line */}
          <p className="relative z-30 text-sm sm:text-base md:text-xl font-medium text-zinc-700 tracking-tight mb-3 sm:mb-5">
            {t.hero.intro}
          </p>

          {/* Main Editorial Stage */}
          <div className="relative w-full md:min-h-[360px] lg:min-h-[410px] flex flex-col items-center select-none">
            <div className="relative z-10 flex flex-col items-center pointer-events-none w-full">
              <h1 className="font-sans font-black tracking-tighter leading-[0.88] text-zinc-950 text-[clamp(2.8rem,10.5vw,7.8rem)] uppercase text-center w-full">
                {t.hero.headlineLine1}
              </h1>
              {' '}
              <p className="font-sans font-extrabold tracking-tighter leading-[0.92] text-[clamp(2rem,7.8vw,5.8rem)] text-stroke-title uppercase text-center w-full mt-1 sm:mt-2">
                {t.hero.headlineLine2}
              </p>
            </div>

            {/* White Outline Overlay over Portrait on Hover (Bazil.fr effect) */}
            <div
              aria-hidden="true"
              className={`absolute top-0 inset-x-0 z-30 flex flex-col items-center pointer-events-none select-none transition-opacity duration-300 ${
                isHovered ? 'md:opacity-100' : 'md:opacity-0'
              } opacity-100`}
            >
              <span className="font-sans font-black tracking-tighter leading-[0.88] text-stroke-white text-[clamp(2.8rem,10.5vw,7.8rem)] uppercase text-center w-full">
                {t.hero.headlineLine1}
              </span>
              {' '}
              <span className="font-sans font-extrabold tracking-tighter leading-[0.92] text-[clamp(2rem,7.8vw,5.8rem)] text-stroke-white uppercase text-center w-full mt-1 sm:mt-2 opacity-75">
                {t.hero.headlineLine2}
              </span>
            </div>

            {/* Optimized Pre-cutout Portrait */}
            <div
              className={`relative md:absolute md:top-2 lg:top-3 z-20 w-full flex justify-center -mt-16 sm:-mt-24 md:mt-0 -translate-x-2 sm:-translate-x-4 md:-translate-x-6 transition-all duration-500 ease-out ${
                isHovered
                  ? 'md:opacity-100 md:scale-100 md:translate-y-0'
                  : 'md:opacity-0 md:scale-95 md:translate-y-3 md:pointer-events-none'
              } opacity-100 scale-100`}
              style={{
                transform: isHovered
                  ? `translate3d(calc(-1.25rem + ${mouseOffset.x}px), ${mouseOffset.y}px, 0)`
                  : undefined,
              }}
            >
              <HeroPortrait src="/hero-portrait-cutout.png" alt={t.hero.portraitAlt} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
