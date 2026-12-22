const ScrollIndicator = ({ targetSection, scrollToSection, isVisible = true, alignRight = false }) => (
  <button
    type="button"
    onClick={() => scrollToSection(targetSection)}
    className={`absolute bottom-8 ${alignRight ? 'right-8' : 'left-1/2 -translate-x-1/2'} hidden flex-col items-center gap-3 text-[#fff4b5] transition-opacity duration-700 md:flex ${isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    aria-label="Scroll to the next section"
  >
    <span className="text-[8px] tracking-[0.3em]">SCROLL</span>
    <span aria-hidden="true" className="text-sm leading-none motion-safe:animate-bounce">▼</span>
  </button>
);

export default ScrollIndicator;
