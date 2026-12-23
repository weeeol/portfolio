import { useState, useEffect } from 'react';
import woodTexture from '../assets/wood.png';

const PLANKS = 12;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
.ls { font-family: 'Press Start 2P', monospace; image-rendering: pixelated; }
.ls-plank { transform: translateY(10px); opacity: 0; transition: transform .1s ease-out, opacity .1s ease-out; }
.ls-plank.laid { transform: none; opacity: 1; }
.ls-walker { transition: left .12s ease-out; }
.ls-hop { transform-origin: 50% 100%; animation: ls-hop .12s cubic-bezier(.3,.7,.4,1); }
@keyframes ls-hop { 0% { transform: scale(1.1,.9); } 50% { transform: translateY(-10px) scale(.95,1.05); } 85% { transform: scale(1.06,.94); } 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .ls-plank, .ls-walker { transition: none; }
  .ls-hop { animation: none; }
}
`;

const LoadingScreen = ({ loadingText, subText, leaving }) => {
  const [progress, setProgress] = useState(0);

  // 50 steps x 30ms = 1.5s, leaving a beat at 100% before PortfolioGUI's 1800ms
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 98) clearInterval(interval);
        return Math.min(p + 2, 100);
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // Only strip trailing dots, so text like "v2.0" survives
  const title = loadingText.replace(/\.+$/, '');
  const laid = Math.floor((progress / 100) * PLANKS);

  return (
    <div
      className={`ls fixed inset-0 z-[100] flex items-center justify-center p-4 bg-repeat transition-opacity duration-500 ease-in-out ${leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      style={{ backgroundColor: '#2d1b14', backgroundImage: `linear-gradient(#1a100ce6, #1a100ce6), url(${woodTexture})`, backgroundSize: 'auto, 250px' }}
    >
      <style>{css}</style>

      <div className="w-full max-w-lg">
        {/* Sign board */}
        <div
          className="border-[6px] border-[#3b2314] px-5 py-6 text-center shadow-[8px_8px_0_#0d0805]"
          style={{ backgroundImage: `url(${woodTexture})`, backgroundColor: '#8b5a2b', backgroundSize: '250px' }}
        >
          <h2 className="text-xl md:text-3xl leading-relaxed text-[#3b2314]">
            {title}
          </h2>
        </div>

        {/* Bridge: each plank is one slice of progress */}
        <div
          role="progressbar"
          aria-label={title}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative mt-20"
        >
          <div
            className="ls-walker absolute bottom-full"
            style={{ left: `calc(${(laid / PLANKS) * 100}% - ${(laid / PLANKS) * 32}px)` }}
          >
            <svg key={laid} className="ls-hop" width="32" height="44" viewBox="0 0 8 11" shapeRendering="crispEdges" aria-hidden="true">
              <path fill="#fcd34d" d="M2 0h4v2H2z" />
              <path fill="#f2c9a0" d="M2 2h4v3H2z" />
              <path fill="#3b2314" d="M5 3h1v1H5z" />
              <path fill="#4ade80" d="M1 5h6v4H1z" />
              <path fill="#e6c17a" d="M2 9h1v2H2zM5 9h1v2H5z" />
            </svg>
          </div>

          <div className="flex gap-1 border-b-4 border-[#3b2314]">
            {Array.from({ length: PLANKS }, (_, i) => (
              <div key={i} className="flex-1 h-6 bg-[#150c08] border-2 border-[#8b5a2b]">
                <div className={`ls-plank h-full bg-[#c48a4a] border-t-4 border-[#e6c17a] ${i < laid ? 'laid' : ''}`} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4 text-xs md:text-sm leading-relaxed">
          <p className="text-[#e6c17a]">{subText}</p>
          <span className="text-[#fff3d1] tabular-nums">{progress}%</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;