import { useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { projectsData } from '../data/projects';

const PAGE_ASPECT_RATIO = 620 / 420;
const MIN_PAGE_WIDTH = 260;
const MAX_PAGE_WIDTH = 420;
const MAX_CONTENTS_ENTRIES = 8;
const MOBILE_CONTENTS_ENTRIES = 5;

const ProjectLedger = () => {
  const bookRef = useRef(null);
  const bookShellRef = useRef(null);
  const coverHoldTimer = useRef(null);
  const coverHoldAnimation = useRef(null);
  const coverHoldStartedAt = useRef(0);
  const coverHoldTriggered = useRef(false);
  const navigationTimers = useRef([]);
  const navigationToken = useRef(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [coverHoldProgress, setCoverHoldProgress] = useState(0);
  const [bookWidth, setBookWidth] = useState(MAX_PAGE_WIDTH);
  const isMobile = bookWidth < 380;
  const contentsPages = [];
  const contentsEntriesPerPage = isMobile ? MOBILE_CONTENTS_ENTRIES : MAX_CONTENTS_ENTRIES;

  useEffect(() => {
    const shell = bookShellRef.current;
    if (!shell) return undefined;

    const updateBookSize = () => {
      const styles = window.getComputedStyle(shell);
      const horizontalInsets =
        parseFloat(styles.paddingLeft) +
        parseFloat(styles.paddingRight) +
        parseFloat(styles.borderLeftWidth) +
        parseFloat(styles.borderRightWidth);
      const availableWidth = Math.max(0, shell.getBoundingClientRect().width - horizontalInsets);
      const isNarrowLayout = window.matchMedia('(max-width: 767px)').matches;
      const pageWidth = isNarrowLayout ? availableWidth : availableWidth / 2;
      // Keep the whole page and the controls visible on phones, including landscape
      const viewportHeight = document.documentElement.clientHeight;
      const heightLimit = isNarrowLayout || viewportHeight < 600
        ? Math.max(MIN_PAGE_WIDTH, (viewportHeight - 180) / PAGE_ASPECT_RATIO)
        : MAX_PAGE_WIDTH;
      const nextWidth = Math.floor(Math.min(MAX_PAGE_WIDTH, pageWidth, heightLimit));
      setBookWidth(nextWidth);
    };

    updateBookSize();
    const observer = new ResizeObserver(updateBookSize);
    observer.observe(shell);
    return () => observer.disconnect();
  }, []);

  for (let index = 0; index < projectsData.length; index += contentsEntriesPerPage) {
    contentsPages.push(projectsData.slice(index, index + contentsEntriesPerPage));
  }

  const pageHeight = Math.round(bookWidth * PAGE_ASPECT_RATIO);
  const pages = [
    { type: 'cover' },
    ...contentsPages.map((projects, index) => ({ type: 'contents', projects, index })),
    ...projectsData.map((project, index) => ({ type: 'chapter', project, index })),
    { type: 'back-cover' },
  ];

  const flipNext = () => bookRef.current?.pageFlip().flipNext('top');
  const flipPrevious = (event) => {
    if (coverHoldTriggered.current) {
      event?.preventDefault();
      event?.stopPropagation();
      coverHoldTriggered.current = false;
      return;
    }
    bookRef.current?.pageFlip().flipPrev('top');
  };
  const clearCoverHold = () => {
    if (coverHoldTimer.current) {
      window.clearTimeout(coverHoldTimer.current);
      coverHoldTimer.current = null;
    }
    if (coverHoldAnimation.current) {
      window.cancelAnimationFrame(coverHoldAnimation.current);
      coverHoldAnimation.current = null;
    }
    coverHoldStartedAt.current = 0;
    setCoverHoldProgress(0);
  };
  const startCoverHold = () => {
    clearCoverHold();
    const updateProgress = (timestamp) => {
      if (coverHoldStartedAt.current === 0) {
        coverHoldStartedAt.current = timestamp;
      }
      const progress = Math.min(1, (timestamp - coverHoldStartedAt.current) / 700);
      setCoverHoldProgress(progress);
      if (progress < 1) {
        coverHoldAnimation.current = window.requestAnimationFrame(updateProgress);
      }
    };
    coverHoldAnimation.current = window.requestAnimationFrame(updateProgress);
    coverHoldTimer.current = window.setTimeout(() => {
      bookRef.current?.pageFlip().turnToPage(0);
      coverHoldTriggered.current = true;
      setCoverHoldProgress(1);
      coverHoldAnimation.current = null;
      coverHoldTimer.current = null;
    }, 700);
  };
  const cancelCoverHold = (event) => {
    if (coverHoldTriggered.current) {
      event.preventDefault();
      event.stopPropagation();
    }
    clearCoverHold();
  };

  useEffect(() => () => {
    if (coverHoldTimer.current) window.clearTimeout(coverHoldTimer.current);
    if (coverHoldAnimation.current) window.cancelAnimationFrame(coverHoldAnimation.current);
    navigationTimers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);
  const openPage = (pageIndex) => {
    navigationToken.current += 1;
    const token = navigationToken.current;
    navigationTimers.current.forEach((timer) => window.clearTimeout(timer));
    navigationTimers.current = [];

    [0, 50, 150, 300].forEach((delay) => {
      const timer = window.setTimeout(() => {
        if (token !== navigationToken.current) return;
        const pageFlip = bookRef.current?.pageFlip();
        if (pageFlip) pageFlip.turnToPage(pageIndex);
      }, delay);
      navigationTimers.current.push(timer);
    });
  };
  const openChapter = (projectIndex) => {
    const chapterPageIndex = pages.findIndex(
      (page) => page.type === 'chapter' && page.index === projectIndex,
    );

    if (chapterPageIndex >= 0) {
      openPage(chapterPageIndex);
    }
  };
  const swipeStart = useRef(null);
  const handleTouchStart = (event) => {
    const { clientX, clientY } = event.touches[0];
    swipeStart.current = { x: clientX, y: clientY };
  };
  const handleTouchEnd = (event) => {
    if (!swipeStart.current) return;
    const dx = event.changedTouches[0].clientX - swipeStart.current.x;
    const dy = event.changedTouches[0].clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0 && currentPage < pages.length - 2) flipNext();
    if (dx > 0 && currentPage > 0) bookRef.current?.pageFlip().flipPrev('top');
  };
  const openContents = () => {
    const contentsPageIndex = pages.findIndex((page) => page.type === 'contents');
    if (contentsPageIndex >= 0) openPage(contentsPageIndex);
  };
  const renderContentsEntry = (project, projectIndex) => (
    <button
      key={project.title}
      type="button"
      onClick={() => openChapter(projectIndex)}
      onPointerMove={(event) => event.stopPropagation()}
      onPointerEnter={(event) => event.stopPropagation()}
      className="ledger-contents-entry"
    >
      <span>{String(projectIndex + 1).padStart(2, '0')}</span>
      <strong>{project.title}</strong>
      
    </button>
  );

  const renderChapter = (project, projectIndex) => (
    <div className="ledger-chapter">
      <span className="ledger-page-number">Chapter {String(projectIndex + 1).padStart(2, '0')}</span>
      <h2>{project.title}</h2>
      <p className="ledger-chapter-lead">{project.desc}</p>
      <div className="ledger-chapter-actions">
        <button
          type="button"
          onClick={() => openContents()}
          className="ledger-inline-button"
        >
          ← Contents
        </button>
        {project.link && (
          <a href={project.link} target="_blank" rel="noreferrer" className="ledger-inline-button">
            Visit →
          </a>
        )}
      </div>
    </div>
  );

  return (
    <section id="projects" className="relative w-full flex flex-col items-center justify-center p-2 md:p-4 bg-transparent min-h-screen snap-start">
      <div className="ledger-book max-w-5xl w-full">
        <div
          ref={bookShellRef}
          className="ledger-flip-shell"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <HTMLFlipBook
            key={bookWidth}
            startPage={currentPage}
            ref={bookRef}
            width={bookWidth}
            height={pageHeight}
            size="fixed"
            minWidth={Math.min(MIN_PAGE_WIDTH, bookWidth)}
            maxWidth={MAX_PAGE_WIDTH}
            minHeight={Math.min(Math.round(MIN_PAGE_WIDTH * PAGE_ASPECT_RATIO), pageHeight)}
            maxHeight={Math.round(MAX_PAGE_WIDTH * PAGE_ASPECT_RATIO)}
            showCover
            usePortrait
            drawShadow
            maxShadowOpacity={0.45}
            flippingTime={900}
            mobileScrollSupport
            useMouseEvents={false}
            className="ledger-flip-book"
            onFlip={(event) => setCurrentPage(Number(event.data))}
          >
            {pages.map((page, pageIndex) => (
              <div className={`ledger-paper ledger-${page.type}`} key={`ledger-page-${pageIndex}`}>
                {page.type === 'cover' && (
                  <div className="ledger-cover-art">
                    <div className="ledger-sprout" aria-hidden="true" />
                    <h1>Town Ledger</h1>
                    <strong>Projects</strong>
                    <small>Veol's archive, vol. I</small>
                  </div>
                )}
                {page.type === 'back-cover' && <div className="ledger-cover-art" aria-hidden="true" />}
                {page.type === 'contents' && (
                  <div className="ledger-contents-page">
                    <span className="ledger-page-number">Contents, page {page.index + 1}</span>
                    <h2 className="ledger-section-title">Project Directory</h2>
                    <div className="ledger-contents-list">
                      {page.projects.map((project, projectIndex) => renderContentsEntry(
                        project,
                        page.index * contentsEntriesPerPage + projectIndex,
                      ))}
                    </div>
                  </div>
                )}
                {page.type === 'chapter' && renderChapter(page.project, page.index)}
              </div>
            ))}
          </HTMLFlipBook>
        </div>

        <div className="ledger-controls flex justify-between items-center mt-5 md:mt-8 px-1 md:px-2">
          <button
            onClickCapture={flipPrevious}
            onPointerDown={startCoverHold}
            onPointerUp={cancelCoverHold}
            onPointerCancel={cancelCoverHold}
            onPointerLeave={clearCoverHold}
            style={{ '--hold-progress': `${coverHoldProgress * 100}%` }}
            disabled={currentPage === 0}
            className="ledger-nav-button"
            title="Click for previous page. Hold to return to the cover."
          >
            ← Prev
          </button>
          <div className="ledger-spread-label text-center mx-2">
            {currentPage === 0 ? 'Closed book' : `Page ${currentPage} of ${pages.length - 2}`}
          </div>
          <button
            onClick={flipNext}
            disabled={currentPage >= pages.length - 2}
            className="ledger-nav-button"
          >
            Next →
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProjectLedger;