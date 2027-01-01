import { useEffect, useRef, useState } from 'react';
import ScrollIndicator from './ScrollIndicator';

const EMAIL = 'veolstevejose@gmail.com';

const iconProps = {
  viewBox: '0 0 24 24',
  width: 20,
  height: 20,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'square',
  'aria-hidden': true,
};

const AboutSection = ({ scrollToSection }) => {
  const [showCopied, setShowCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setShowCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setShowCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="about" className="relative w-full flex flex-col items-center justify-center px-4 py-12 md:py-24 bg-transparent min-h-screen snap-start">
      <article className="about-scene">
        <div className="about-sign">
          <h2>Building useful software and exploring interactive worlds</h2>
        </div>

        <div className="about-dialogue">
          <div className="about-speech">
            <p>I&rsquo;m a third-year CS engineering student. I like building full-stack apps, databases, games and internal tools.</p>

            <dl className="about-facts">
              <dt>Newly Built</dt>
              <dd>RouteSync, an Android app that shows current bus routes and tracks buses for local riders</dd>
              <dt>Looking for</dt>
              <dd>Roles in software engineering, game development and internal tools</dd>
            </dl>
          </div>

          <nav className="about-choices" aria-label="Contact and profiles">
            <a href="https://github.com/weeeol" target="_blank" rel="noreferrer">
              <svg {...iconProps}><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></svg>
              GitHub
            </a>
            <a href="https://www.linkedin.com/in/veolstevejose" target="_blank" rel="noreferrer">
              <svg {...iconProps}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><path d="M2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></svg>
              LinkedIn
            </a>
            <button type="button" onClick={handleCopyEmail}>
              <svg {...iconProps}><path d="M2 5h20v14H2z" /><path d="M2 6l10 7 10-7" /></svg>
              <span aria-live="polite">{showCopied ? 'Copied' : 'Copy email'}</span>
            </button>
            <a href="/resume.pdf" download="Veol_Steve_Jose_Resume.pdf">
              <svg {...iconProps}><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></svg>
              Resume
            </a>
          </nav>
        </div>
      </article>

      <ScrollIndicator targetSection="skills" scrollToSection={scrollToSection} alignRight />
    </section>
  );
};

export default AboutSection;