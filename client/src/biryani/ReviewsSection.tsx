import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { ABOUT, type Review } from './data';
import { createVarTween, easeOutQuad } from './motion';

const PAGE_SIZE = 3;
const OUT_DURATION_MS = 170;
const IN_DURATION_MS = 390;

const LAUREL_LEAVES: [number, number, number][] = [
  [13, 15, -29],
  [11, 27, -47],
  [14, 39, -54],
  [20, 51, -67],
  [21, 24, 32],
  [20, 37, 35],
  [28, 49, 49],
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className="wl-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(rating)}
      {'☆'.repeat(Math.max(0, 5 - rating))}
    </span>
  );
}

function Laurel({ right = false }: { right?: boolean }) {
  return (
    <svg
      className={`wl-laurel${right ? ' wl-laurel-right' : ''}`}
      viewBox="0 0 42 68"
      aria-hidden="true"
    >
      <path d="M35 64C13 52 6 31 17 7" fill="none" stroke="currentColor" strokeWidth={2} />
      {LAUREL_LEAVES.map(([cx, cy, rotate], index) => (
        <ellipse
          key={index}
          cx={cx}
          cy={cy}
          rx={3.5}
          ry={7.5}
          fill="currentColor"
          transform={`rotate(${rotate} ${cx} ${cy})`}
        />
      ))}
    </svg>
  );
}

function ProductFigure({
  product,
  side,
}: {
  product: (typeof ABOUT.products)[number];
  side: 'left' | 'right';
}) {
  return (
    <figure className={`wl-product wl-${side}`}>
      <span className="wl-disc" aria-hidden="true" />
      <img
        className="wl-product-image"
        src={product.image}
        alt={product.alt}
        width={960}
        height={960}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        {product.name.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </figcaption>
    </figure>
  );
}

type Phase = 'idle' | 'out' | 'in';

type ReviewsSectionProps = {
  sectionRef: RefObject<HTMLElement | null>;
  staticMode: boolean;
};

export function ReviewsSection({ sectionRef, staticMode }: ReviewsSectionProps) {
  const pages = useMemo<Review[][]>(() => {
    const sorted = [...ABOUT.reviews].sort((a, b) => b.order - a.order);
    const result: Review[][] = [];
    for (let i = 0; i < sorted.length; i += PAGE_SIZE) result.push(sorted.slice(i, i + PAGE_SIZE));
    return result;
  }, []);

  const [page, setPage] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [direction, setDirection] = useState<1 | -1>(1);
  const currentRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  // When the page switches into static mode mid-animation, settle instantly.
  useEffect(() => {
    if (!staticMode) return;
    clearTimer();
    setPhase('idle');
    setPage(currentRef.current);
  }, [staticMode]);

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= pages.length || next === currentRef.current) return;
      const dir: 1 | -1 = next > currentRef.current ? 1 : -1;
      currentRef.current = next;

      if (staticMode) {
        setPage(next);
        setPhase('idle');
        return;
      }

      clearTimer();
      setDirection(dir);
      setPhase('out');
      timerRef.current = window.setTimeout(() => {
        setPage(next);
        setPhase('in');
        timerRef.current = window.setTimeout(() => {
          setPhase('idle');
          timerRef.current = null;
        }, IN_DURATION_MS);
      }, OUT_DURATION_MS);
    },
    [pages.length, staticMode],
  );

  const onControlsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(currentRef.current + (event.key === 'ArrowLeft' ? -1 : 1));
  };

  // Pointer parallax (--wl-x / --wl-y), matching the reference's fine-pointer-only drift.
  useEffect(() => {
    if (staticMode) return;
    const section = sectionRef.current;
    if (!section) return;

    const xTween = createVarTween(section, '--wl-x', 0.55, easeOutQuad);
    const yTween = createVarTween(section, '--wl-y', 0.55, easeOutQuad);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || window.innerWidth < 1000) return;
      const rect = section.getBoundingClientRect();
      xTween.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
      yTween.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onPointerLeave = () => {
      xTween.set(0);
      yTween.set(0);
    };

    section.addEventListener('pointermove', onPointerMove);
    section.addEventListener('pointerleave', onPointerLeave);
    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      xTween.kill();
      yTween.kill();
      section.style.removeProperty('--wl-x');
      section.style.removeProperty('--wl-y');
    };
  }, [sectionRef, staticMode]);

  // Non-cinematic desktop fallback: reveal once on intersection (mirrors the reference GSAP reveal).
  useEffect(() => {
    if (staticMode) return;
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          if (section.closest('[data-cinematic]')) return;
          section.classList.add('wl-in');
        }
      },
      { threshold: 0.22 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      section.classList.remove('wl-in');
    };
  }, [sectionRef, staticMode]);

  return (
    <section id="about" className="wl-section" aria-labelledby="wl-title" ref={sectionRef}>
      <h2 className="wl-title" id="wl-title">
        {ABOUT.title.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </h2>
      <div className="wl-layout">
        <ProductFigure product={ABOUT.products[0]} side="left" />
        <div className="wl-reviews" role="region" aria-label="Demo customer reviews">
          <div className="wl-rating">
            <Laurel />
            <div>
              <div className="wl-rating-value" aria-label={`${ABOUT.rating} out of 5`}>
                {ABOUT.rating}
                <small>/5</small>
              </div>
              <Stars rating={5} />
            </div>
            <Laurel right />
          </div>
          <div
            className="wl-cards"
            data-phase={phase}
            data-dir={direction > 0 ? 'next' : 'prev'}
            aria-live="polite"
            aria-atomic="true"
          >
            {pages[page].map((review) => (
              <article className="wl-card" key={review.order}>
                <Stars rating={review.rating} />
                <p>{review.text}</p>
              </article>
            ))}
          </div>
          <div
            className="wl-controls"
            role="group"
            aria-label="Review pages"
            onKeyDown={onControlsKeyDown}
          >
            <button
              type="button"
              className="wl-arrow"
              disabled={page === 0}
              aria-label="Previous reviews"
              onClick={() => go(currentRef.current - 1)}
            >
              ←
            </button>
            {pages.map((_, index) => (
              <button
                type="button"
                key={index}
                className="wl-page"
                aria-label={`Review page ${index + 1}`}
                aria-current={page === index ? 'page' : undefined}
                onClick={() => go(index)}
              >
                <span />
              </button>
            ))}
            <button
              type="button"
              className="wl-arrow"
              disabled={page === pages.length - 1}
              aria-label="Next reviews"
              onClick={() => go(currentRef.current + 1)}
            >
              →
            </button>
          </div>
          <p className="wl-disclosure">{ABOUT.disclosure}</p>
        </div>
        <ProductFigure product={ABOUT.products[1]} side="right" />
      </div>
      <img className="wl-edge wl-edge-lettuce" src="/assets/biryani/ing-mint.svg" alt="" loading="lazy" />
      <img className="wl-edge wl-edge-tomato" src="/assets/biryani/ing-chilli.svg" alt="" loading="lazy" />
    </section>
  );
}
