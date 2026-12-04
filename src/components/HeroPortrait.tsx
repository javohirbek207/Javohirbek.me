import React from 'react';

interface HeroPortraitProps {
  src: string;
  alt: string;
}

export const HeroPortrait: React.FC<HeroPortraitProps> = ({ src, alt }) => {
  return (
    <div className="relative select-none pointer-events-none w-full flex flex-col items-center justify-center">
      <div className="relative w-full max-w-[300px] sm:max-w-[360px] md:max-w-[410px] lg:max-w-[450px] mx-auto flex items-start justify-center h-[270px] sm:h-[320px] md:h-[360px] lg:h-[400px]">
        <img
          src={src}
          alt={alt}
          width={619}
          height={539}
          loading="eager"
          decoding="async"
          className="w-full h-full transition-all duration-500 ease-out object-contain object-top"
          style={{
            maskImage: 'linear-gradient(to bottom, black 76%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 76%, transparent 100%)',
            filter: 'drop-shadow(0 16px 32px rgba(9,9,11,0.08))',
          }}
        />
      </div>
    </div>
  );
};
