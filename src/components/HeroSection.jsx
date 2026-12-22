import { useState, useEffect } from 'react';
import ScrollIndicator from './ScrollIndicator';

const nameSparkles = [
  { left: '3%', top: '-17px', delay: '-0.2s', duration: '2.4s', size: '4px' },
  { left: '11%', top: 'calc(100% + 5px)', delay: '-1.4s', duration: '2.8s', size: '3px' },
  { left: '22%', top: '-17px', delay: '-0.8s', duration: '3.1s', size: '4px' },
  { left: '35%', top: 'calc(100% + 5px)', delay: '-2.1s', duration: '2.5s', size: '3px' },
  { left: '48%', top: '-17px', delay: '-1.1s', duration: '3.3s', size: '4px' },
  { left: '58%', top: 'calc(100% + 5px)', delay: '-0.5s', duration: '2.6s', size: '3px' },
  { left: '69%', top: '-17px', delay: '-2.4s', duration: '3s', size: '4px' },
  { left: '76%', top: 'calc(100% + 5px)', delay: '-1.7s', duration: '2.7s', size: '3px' },
  { left: '88%', top: '-17px', delay: '-0.9s', duration: '3.2s', size: '4px' },
  { left: '96%', top: 'calc(100% + 5px)', delay: '-2.7s', duration: '2.5s', size: '3px' },
];

const HeroSection = ({ showName, isDripping, drops, scrollToSection }) => {
  const [isPulsing, setIsPulsing] = useState(false);

  useEffect(() => {
    if (!showName) {
      return;
    }

    // Once it has faded in, start the continuous pulse animation (2000ms)
    const timer2 = setTimeout(() => setIsPulsing(true), 2000);

    return () => {
      clearTimeout(timer2);
      setIsPulsing(false);
    };
  }, [showName]);

  return (
    <section id="hero" className="w-full min-h-screen snap-start flex flex-col items-center justify-center p-6 bg-transparent relative pb-20">
      <div className={`relative transition-all duration-[1200ms] ease-out ${showName ? 'scale-100 blur-none opacity-100 brightness-100' : 'scale-[0.4] blur-xl opacity-0 brightness-50'}`}>
        <h1 
          className={`hero-name text-3xl md:text-5xl lg:text-7xl tracking-widest text-center px-4 leading-normal select-none pointer-events-none relative z-10 transition-all duration-1000 ease-in-out ${isPulsing ? 'name-glow-pulse' : ''}`}
        >
          Veol Steve Jose
          {showName && (
            <span className="hero-name-sparkles" aria-hidden="true">
              {nameSparkles.map((sparkle, index) => (
                <span
                  key={index}
                  className="hero-name-sparkle"
                  style={{
                    left: sparkle.left,
                    top: sparkle.top,
                    width: sparkle.size,
                    height: sparkle.size,
                    animationDelay: sparkle.delay,
                    animationDuration: sparkle.duration,
                  }}
                />
              ))}
            </span>
          )}
        </h1>

        {isDripping && (
          <div className="absolute inset-x-0 bottom-2 md:bottom-4 h-0 pointer-events-none z-0">
            {drops.map((drop, i) => (
              <div
                key={i}
                className="absolute transition-opacity duration-300"
                style={{
                  left: `${drop.left}%`,
                  width: `${drop.size}px`,
                  height: `${drop.size}px`,
                  backgroundColor: drop.color,
                  animation: `pixel-drip ${drop.duration}s linear infinite`,
                  animationDelay: `${drop.delay}s`,
                  boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.2)'
                }}
              />
            ))}
          </div>
        )}
      </div>
      <ScrollIndicator targetSection="about" scrollToSection={scrollToSection} isVisible={showName} />
    </section>
  );
};

export default HeroSection;
