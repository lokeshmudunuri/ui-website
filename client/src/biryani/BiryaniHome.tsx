import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { BRAND, HERO_PRELOAD, PRODUCTS, priceLabel } from './data';
import { EmblemLogo, HandiMark } from './Emblem';
import { MenuSection } from './MenuSection';
import { ReviewsSection } from './ReviewsSection';
import { LocationSection } from './LocationSection';
import { setupCinematicScroll, type CinematicScrollHandle } from './timeline';
import { createVarTween, easeOutCubic, useMediaQuery } from './motion';
import './biryani.css';

const COARSE_QUERY = '(max-width: 999px), (hover: none) and (pointer: coarse)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const PALETTE_STYLE = {
  '--yellow': BRAND.palette.yellow,
  '--red': BRAND.palette.red,
  '--cream': BRAND.palette.cream,
  '--espresso': BRAND.palette.espresso,
} as CSSProperties;

/** Scalloped sticker outline: 288-point polar curve (ported from the reference). */
const STICKER_CLIP = `polygon(${Array.from({ length: 288 }, (_, index) => {
  const angle = (index * Math.PI) / 144;
  const radius = 47 + 1.35 * Math.cos(angle * 24);
  return `${(50 + radius * Math.cos(angle)).toFixed(2)}% ${(50 + radius * Math.sin(angle)).toFixed(2)}%`;
}).join(',')})`;

const MOBILE_REVEAL_SELECTOR = [
  '.wm-heading-block h2',
  '.wm-intro',
  '.wm-feature-panel',
  '.wm-feature-copy',
  '.wm-feature-wrap',
  '.wm-categories',
  '.wm-dish',
  '.wl-title span',
  '.wl-product',
  '.wl-reviews',
  '#find-heading',
  '.find-map',
  '.find-info',
  '.find-wordmark',
  '.find-social',
  '.find-copyright',
].join(',');

const LOADER_INGREDIENTS = [
  '/assets/biryani/ing-saffron.svg',
  '/assets/biryani/ing-staranise.svg',
  '/assets/biryani/ing-chilli.svg',
  '/assets/biryani/ing-rice.svg',
  '/assets/biryani/ing-mint.svg',
];

const shouldShowLoader = () => {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash;
  return !hash || hash === '#home';
};

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
  });
}

type LoaderState = 'hidden' | 'showing' | 'exiting';

export function BiryaniHome() {
  const [productIndex, setProductIndex] = useState(0);
  const product = PRODUCTS[productIndex];

  const coarse = useMediaQuery(COARSE_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const staticMode = coarse || reducedMotion;

  const initialLoaderRef = useRef<boolean>(shouldShowLoader());
  const [loaderState, setLoaderState] = useState<LoaderState>(() =>
    initialLoaderRef.current ? 'showing' : 'hidden',
  );

  const mainRef = useRef<HTMLElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const runRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const wrapStageRef = useRef<HTMLDivElement>(null);
  const modelStageRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const featureWrapRef = useRef<HTMLImageElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const locationRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<CinematicScrollHandle | null>(null);

  // ---------------------------------------------------------------- timeline
  useLayoutEffect(() => {
    const run = runRef.current;
    const hero = heroRef.current;
    const wrapStage = wrapStageRef.current;
    const frame = frameRef.current;
    const menu = menuRef.current;
    const featureWrap = featureWrapRef.current;
    const about = aboutRef.current;
    const location = locationRef.current;
    const topbar = topbarRef.current;
    if (!run || !hero || !wrapStage || !frame || !menu || !featureWrap || !about || !location || !topbar) {
      return;
    }
    const handle = setupCinematicScroll(
      { root: run, run, hero, wrapStage, frame, menu, featureWrap, about, location, topbar },
      staticMode,
    );
    scrollRef.current = handle;
    return () => {
      handle.destroy();
      scrollRef.current = null;
    };
  }, [staticMode]);

  // Re-measure travel offsets whenever the active product (and its poster aspect) changes.
  useEffect(() => {
    scrollRef.current?.refresh();
  }, [productIndex]);

  // Re-measure once the hero artwork has actually decoded.
  useEffect(() => {
    let cancelled = false;
    void Promise.all(HERO_PRELOAD.map(preloadImage)).then(() => {
      if (!cancelled) scrollRef.current?.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // ------------------------------------------------------------------ loader
  useEffect(() => {
    if (!initialLoaderRef.current) return;
    let cancelled = false;
    const started = performance.now();
    const timers: number[] = [];

    const finish = () => {
      if (cancelled) return;
      const wait = Math.max(0, 1150 - (performance.now() - started));
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          const reduce = window.matchMedia(REDUCED_MOTION_QUERY).matches;
          const main = mainRef.current;
          if (main && !reduce && window.scrollY === 0) {
            main.classList.add('is-intro');
            timers.push(window.setTimeout(() => main.classList.remove('is-intro'), 2100));
          }
          setLoaderState('exiting');
          timers.push(
            window.setTimeout(() => {
              if (!cancelled) setLoaderState('hidden');
            }, 340),
          );
        }, wait),
      );
    };

    const maxWait = new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, 2800));
    });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    void Promise.race([Promise.all([Promise.all(HERO_PRELOAD.map(preloadImage)), fontsReady]), maxWait]).then(
      finish,
    );

    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  // --------------------------------------------------------- pointer parallax
  useEffect(() => {
    if (coarse) return;
    const hero = heroRef.current;
    if (!hero) return;

    const xTween = createVarTween(hero, '--pointer-x', 0.76, easeOutCubic);
    const yTween = createVarTween(hero, '--pointer-y', 0.76, easeOutCubic);

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || hero.classList.contains('motion-hidden') || document.hidden) {
        return;
      }
      const rect = hero.getBoundingClientRect();
      xTween.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
      yTween.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onPointerLeave = () => {
      xTween.set(0);
      yTween.set(0);
    };

    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerleave', onPointerLeave);
    return () => {
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      xTween.kill();
      yTween.kill();
      hero.style.removeProperty('--pointer-x');
      hero.style.removeProperty('--pointer-y');
    };
  }, [coarse]);

  // ----------------------------------------------------- visibility / offscreen
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const onVisibility = () => hero.classList.toggle('paused', document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const observer = new IntersectionObserver(([entry]) => {
      hero.classList.toggle('offscreen', !entry.isIntersecting);
    });
    observer.observe(hero);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      hero.classList.remove('paused', 'offscreen');
    };
  }, []);

  // ------------------------------------------- coarse-pointer section reveals
  useEffect(() => {
    if (!coarse) return;
    const run = runRef.current;
    if (!run) return;

    const targets = Array.from(run.querySelectorAll<HTMLElement>(MOBILE_REVEAL_SELECTOR));
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.mobileEntered = '';
          obs.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -4% 0px' },
    );
    for (const target of targets) observer.observe(target);

    return () => {
      observer.disconnect();
      for (const target of targets) delete target.dataset.mobileEntered;
    };
  }, [coarse]);

  // ------------------------------------------------------------------ product
  const selectProduct = useCallback((index: number) => {
    if (runRef.current?.dataset.travelling === 'true') return;
    setProductIndex((current) => (current === index ? current : index));
  }, []);

  const onChoiceKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? PRODUCTS.length - 1
          : (index + (event.key === 'ArrowRight' ? 1 : -1) + PRODUCTS.length) % PRODUCTS.length;
    selectProduct(next);
    heroRef.current?.querySelectorAll<HTMLButtonElement>('.choice')[next]?.focus();
  };

  const loaderVisible = loaderState !== 'hidden';

  return (
    <main
      ref={mainRef}
      className="biryani-site"
      style={PALETTE_STYLE}
      data-static={staticMode ? '' : undefined}
      data-touch-stage={coarse && !reducedMotion ? '' : undefined}
      inert={loaderState === 'showing' ? true : undefined}
    >
      <header className="topbar" ref={topbarRef}>
        <a className="logo" href="#home" aria-label={`${BRAND.name} home`}>
          <EmblemLogo />
        </a>
        <nav aria-label="Main navigation">
          {BRAND.navigation.map((item, index) => (
            <a key={item.href} href={item.href} aria-current={index === 0 ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="find" href={BRAND.find.href}>
          <span className="pin" aria-hidden="true" />
          {BRAND.find.label}
        </a>
      </header>

      <div className="section-run" ref={runRef} style={PALETTE_STYLE}>
        <div className="section-frame" ref={frameRef}>
          <section className="hero" id="home" ref={heroRef} data-product={product.id}>
            <div className="hero-atmosphere" aria-hidden="true" />
            <div className="sun" aria-hidden="true" />
            <h1 className="display" aria-label={BRAND.headline.join(' ')}>
              {BRAND.headline.map((line, index) => (
                <span className={`display-line line-${index + 1}`} key={line}>
                  {line}
                </span>
              ))}
            </h1>

            {PRODUCTS.map((item) => (
              <div
                className={`food-layer${product.id === item.id ? ' shown' : ''}`}
                key={item.id}
                aria-hidden="true"
              >
                {item.ingredients.map((ingredient, index) => (
                  <span
                    key={index}
                    data-piece="true"
                    className={`piece depth-${ingredient.depth}${ingredient.mobile ? ' mobile-piece' : ''}`}
                    style={
                      {
                        '--x': `${ingredient.x}%`,
                        '--y': `${ingredient.y}%`,
                        '--w': `${ingredient.width}%`,
                        '--angle': `${ingredient.angle}deg`,
                        '--delay': `${(-0.79 * index).toFixed(2)}s`,
                        '--duration': `${(5.3 + ((index * 1.2) % 4)).toFixed(2)}s`,
                      } as CSSProperties
                    }
                  >
                    <img src={ingredient.image} alt="" decoding="async" />
                  </span>
                ))}
              </div>
            ))}

            <div className="wrap-stage" ref={wrapStageRef}>
              <div className="wrap-stage-opening">
                <div ref={modelStageRef} className="model-stage" aria-hidden="true" />
                {PRODUCTS.map((item) => (
                  <img
                    key={item.id}
                    className={`poster${product.id === item.id ? ' current' : ''}`}
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    fetchPriority={item.id === PRODUCTS[0].id ? 'high' : 'low'}
                  />
                ))}
              </div>
            </div>

            <div className="intro">
              <p>
                {BRAND.copy.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
              <a className="cta" href={BRAND.cta.href}>
                {BRAND.cta.label}
                <span className="arrow" aria-hidden="true" />
              </a>
            </div>

            <div className="sticker" style={{ clipPath: STICKER_CLIP }}>
              <i aria-hidden="true" />
              <span>
                {BRAND.sticker[0]}
                <br />
                {BRAND.sticker[1]}
              </span>
              <i aria-hidden="true" />
            </div>

            <div id="wrap-selector" className="menu" role="group" aria-label="Choose a biryani">
              {PRODUCTS.map((item, index) => (
                <button
                  key={item.id}
                  className="choice"
                  type="button"
                  aria-pressed={product.id === item.id}
                  onClick={() => selectProduct(index)}
                  onKeyDown={(event) => onChoiceKeyDown(event, index)}
                >
                  <span className="coin">
                    <span className="coin-mask">
                      <img src={item.image} alt="" width={170} height={170} />
                    </span>
                  </span>
                  <strong>{item.shortName}</strong>
                  <span className="price">{priceLabel(item.price)}</span>
                  <span className="selection-mark" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <MenuSection sectionRef={menuRef} featureWrapRef={featureWrapRef} product={product} />
          <ReviewsSection sectionRef={aboutRef} staticMode={staticMode} />
          <LocationSection sectionRef={locationRef} />
        </div>
      </div>

      {loaderVisible ? (
        <div
          className={`biryani-loader${loaderState === 'exiting' ? ' is-exiting' : ''}`}
          role="status"
          aria-live="polite"
          aria-hidden={loaderState === 'exiting' ? true : undefined}
        >
          <div className="loading-orbit" aria-hidden="true">
            <div className="loading-bowl">
              <HandiMark />
            </div>
            <div className="loading-ingredients">
              {LOADER_INGREDIENTS.map((src) => (
                <span key={src}>
                  <img src={src} alt="" />
                </span>
              ))}
            </div>
          </div>
          <div className="loading-caption">
            <i aria-hidden="true" />
            <span>Loading {BRAND.name}…</span>
          </div>
        </div>
      ) : null}
    </main>
  );
}
