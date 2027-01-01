import { useState, useRef } from 'react';
import ScrollIndicator from './ScrollIndicator';

const PADDING = 20;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const skillGroups = [
  { title: 'Languages', tilt: -1.5, lines: ['C, C++, C#', 'Java, Python', 'JavaScript, Kotlin', 'HTML, CSS'] },
  { title: 'Web development', tilt: 1, lines: ['React, Next.js', 'Node.js, FastAPI', 'Vite, REST APIs', 'Responsive UI'] },
  { title: 'Game dev and design', tilt: -1, lines: ['Unreal Engine', 'Unity, Pygame', 'Blender, 3D design', 'Gameplay systems'] },
  { title: 'Data and platforms', tilt: 1, lines: ['SQLite, MySQL', 'Vercel, Render', 'Git, Linux'] },
  { title: 'AI agents', tilt: -0.5, lines: ['Google Gemini', 'Google AI Studio', 'OpenAI API, Agents SDK', 'Tool use, orchestration, workflows'] },
];

const DraggableNote = ({ title, lines, tilt }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const drag = useRef(null);

  const handlePointerDown = (e) => {
    // Touch is left alone so that swiping over a note scrolls the page
    if (e.pointerType === 'touch' || e.button !== 0) return;

    const note = e.currentTarget;
    const board = note.closest('.skills-board').getBoundingClientRect();
    const rect = note.getBoundingClientRect();

    drag.current = {
      startX: e.clientX - position.x,
      startY: e.clientY - position.y,
      minX: board.left - (rect.left - position.x) + PADDING,
      maxX: board.right - (rect.right - position.x) - PADDING,
      minY: board.top - (rect.top - position.y) + PADDING,
      maxY: board.bottom - (rect.bottom - position.y) - PADDING,
    };

    note.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const d = drag.current;
    if (!d) return;

    setPosition({
      x: clamp(e.clientX - d.startX, d.minX, d.maxX),
      y: clamp(e.clientY - d.startY, d.minY, d.maxY),
    });
  };

  const handlePointerUp = () => {
    drag.current = null;
    setIsDragging(false);
  };

  return (
    <article
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`skills-note ${isDragging ? 'is-dragging' : ''}`}
      style={{
        '--x': `${position.x}px`,
        '--y': `${position.y}px`,
        '--tilt': `${tilt}deg`,
      }}
    >
      <h3>{title}</h3>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </article>
  );
};

const SkillsBoard = ({ scrollToSection }) => (
  <section id="skills" className="relative w-full flex flex-col items-center justify-center px-4 pt-4 pb-16 bg-transparent min-h-screen snap-start">
    <div className="skills-board">
      <h2 className="skills-title">Skills</h2>

      <p className="skills-hint">Swipe for more</p>

      <div className="skills-notes">
        {skillGroups.map((group) => (
          <DraggableNote key={group.title} {...group} />
        ))}
      </div>
    </div>
    <ScrollIndicator targetSection="projects" scrollToSection={scrollToSection} alignRight />
  </section>
);

export default SkillsBoard;