/**
 * Cinematic scroll timeline for the BIRYANI home page.
 *
 * Port of the reference WRAP'D scroll system: a 375svh "run" with a sticky
 * 100svh frame, four scene stops (home / menu / about / location), CSS custom
 * properties driving the scene transitions, wheel step navigation, keyboard
 * paging, hash links and snap-back on interrupted native scrolls.
 */

export type SceneId = 'home' | 'menu' | 'about' | 'location';

export type ScrollElements = {
  root: HTMLElement;
  run: HTMLElement;
  hero: HTMLElement;
  wrapStage: HTMLElement;
  frame: HTMLElement;
  menu: HTMLElement;
  featureWrap: HTMLElement;
  about: HTMLElement;
  location: HTMLElement;
  topbar: HTMLElement;
};

const SCENE_HASHES = ['#home', '#menu', '#about', '#location'] as const;
const SCENE_IDS: SceneId[] = ['home', 'menu', 'about', 'location'];
const LAST_SCENE = SCENE_HASHES.length - 1;
const WHEEL_STEP = 34;
const WHEEL_GAP = 160;
const SNAP_DELAY = 700;
const TRAVEL_DURATION = [1.2, 0.9, 0.8];
const DEFAULT_POSTER_ASPECT = 1500 / 779;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** sine.inOut easing on a clamped 0..1 ramp (same curve as GSAP "sine.inOut"). */
const ramp = (value: number, from: number, to: number) => {
  const t = clamp01((value - from) / (to - from));
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
};

const blurFilter = (amount: number, active: boolean) =>
  active && amount > 0.05 ? `blur(${amount.toFixed(2)}px)` : 'none';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type CinematicScrollHandle = {
  destroy: () => void;
  refresh: () => void;
};

export function setupCinematicScroll(els: ScrollElements, staticMode: boolean): CinematicScrollHandle {
  const { root, run, hero, wrapStage, frame, menu, featureWrap, about, location, topbar } = els;

  const homeLink = topbar.querySelector<HTMLAnchorElement>('nav a[href="#home"]');
  const menuLink = topbar.querySelector<HTMLAnchorElement>('nav a[href="#menu"]');
  const aboutLink = topbar.querySelector<HTMLAnchorElement>('nav a[href="#about"]');
  const locationLink = topbar.querySelector<HTMLAnchorElement>('nav a[href="#location"]');
  const navLinks: Record<SceneId, HTMLAnchorElement | null> = {
    home: homeLink,
    menu: menuLink,
    about: aboutLink,
    location: locationLink,
  };

  const leftProductImage = about.querySelector<HTMLElement>('.wl-left .wl-product-image');
  const dishesGrid = menu.querySelector<HTMLElement>('.wm-dishes');
  const aboutLeft = about.querySelector<HTMLElement>('.wl-left');
  const aboutRight = about.querySelector<HTMLElement>('.wl-right');
  const reviewCards = about.querySelector<HTMLElement>('.wl-cards');
  const findContent = location.querySelector<HTMLElement>('.find-content');
  const findFooter = location.querySelector<HTMLElement>('.find-footer');
  const heroAtmosphere = hero.querySelector<HTMLElement>('.hero-atmosphere');

  const introAndSelector = Array.from(hero.querySelectorAll<HTMLElement>('.intro,.menu'));
  const heroFiltered = Array.from(
    hero.querySelectorAll<HTMLElement>('.sun,.display,.intro,.sticker,.menu,.food-layer'),
  );

  const varTargets: Record<string, HTMLElement[]> = {
    'back-dark': [frame],
    'back-yellow': [frame],
    'wrap-x': [wrapStage],
    'wrap-y': [wrapStage],
    'wrap-scale': [wrapStage],
    'wrap-angle': [wrapStage],
    'stage-alpha': [wrapStage],
    'menu-alpha': [menu],
    'menu-out': [menu],
    'menu-filter': [menu],
    'menu-detail': dishesGrid ? [dishesGrid] : [],
    'local-alpha': [about],
    'local-out': [about],
    'local-filter': [about],
    'classic-alpha': leftProductImage ? [leftProductImage] : [],
    'local-exit': [aboutLeft, aboutRight].filter((el): el is HTMLElement => Boolean(el)),
    'box-x': aboutRight ? [aboutRight] : [],
    'box-scale': aboutRight ? [aboutRight] : [],
    'review-reveal': reviewCards ? [reviewCards] : [],
    'location-alpha': findContent ? [findContent] : [],
    'location-filter': findContent ? [findContent] : [],
    'location-y': findContent ? [findContent] : [],
    'footer-alpha': findFooter ? [findFooter] : [],
    'footer-y': findFooter ? [findFooter] : [],
    'red-alpha': heroAtmosphere ? [heroAtmosphere] : [],
    'hero-filter': heroFiltered,
  };
  const varCache = new Map<string, string>();

  const setVar = (name: string, value: string) => {
    if (varCache.get(name) === value) return;
    varCache.set(name, value);
    for (const el of varTargets[name] ?? []) el.style.setProperty(`--${name}`, value);
  };

  const setData = (el: HTMLElement, key: string, value: string) => {
    if (el.dataset[key] !== value) el.dataset[key] = value;
  };

  // ------------------------------------------------------------------ state
  const stops = [0, 1, 2, 3];
  let frameHeight = 1;
  let frameWidth = 1;
  let runTop = 0;
  let firstStop = 1;
  let dirty = true;
  let lastPosition = -1;
  let navScene = '';
  let currentScene = 0;
  let cinematic = false;
  let rafId = 0;
  let initialRaf = 0;
  let wheelActive = false;

  // Measured travel offsets (see measure()).
  let featureX = 0;
  let featureY = 0;
  let featureScale = 1;
  let localsX = 0;
  let localsY = 0;
  let localsScale = 1;

  // Tween / wheel gesture state.
  let tween: { kill: () => void } | null = null;
  let tweenValue = 0;
  let wheelTarget: { from: number; to: number; direction: number } | null = null;
  let snapTarget: number | null = null;
  let snapTimer = 0;
  let wheelAccum = 0;
  let wheelFired = false;
  let lastWheelTime = -Infinity;

  const hasScrollEnd = 'onscrollend' in document;
  const cinematicQuery = window.matchMedia('(min-width: 1000px) and (min-height: 680px)');

  const setNavScene = (scene: SceneId) => {
    if (navScene === scene) return;
    navScene = scene;
    topbar.classList.toggle('on-about', scene === 'about' && !cinematic);
    topbar.classList.toggle('on-location', scene === 'location');
    for (const id of SCENE_IDS) {
      const link = navLinks[id];
      if (!link) continue;
      if (id === scene) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  };

  const sceneAtStop = (offset: number) => stops.findIndex((stop) => Math.abs(stop - offset) <= 1);

  const scenePosition = (offset: number) => {
    const exact = sceneAtStop(offset);
    if (exact !== -1) return exact;
    const base = offset < stops[1] ? 0 : offset < stops[2] ? 1 : 2;
    return base + clamp01((offset - stops[base]) / (stops[base + 1] - stops[base]));
  };

  const scrollTopFor = (scenePositionValue: number) => {
    const index = Math.min(LAST_SCENE - 1, Math.floor(scenePositionValue));
    return runTop + lerp(stops[index], stops[index + 1], scenePositionValue - index);
  };

  const measure = () => {
    frameHeight = frame.offsetHeight;
    frameWidth = frame.offsetWidth;
    runTop = run.getBoundingClientRect().top + window.scrollY;
    firstStop = Math.max(1, frameHeight * 1.15);
    stops[1] = firstStop;
    stops[2] = firstStop + frameHeight * 0.9;
    stops[3] = stops[2] + frameHeight * 0.7;
    lastPosition = -1;

    const featureRect = featureWrap.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const stageW = wrapStage.offsetWidth;
    const stageH = wrapStage.offsetHeight;
    const poster = hero.querySelector<HTMLImageElement>('.poster.current');
    const aspect =
      poster && poster.naturalWidth > 0 && poster.naturalHeight > 0
        ? poster.naturalWidth / poster.naturalHeight
        : DEFAULT_POSTER_ASPECT;
    // Width the contain-fitted poster actually paints inside a box.
    const containedWidth = (boxW: number, boxH: number) => Math.min(boxW, boxH * aspect);

    featureX = featureRect.left + featureRect.width / 2 - frameRect.left - wrapStage.offsetLeft - stageW / 2;
    featureY = featureRect.top + featureRect.height / 2 - frameRect.top - wrapStage.offsetTop - stageH / 2;
    featureScale =
      (1.05 * containedWidth(featureWrap.offsetWidth, featureWrap.offsetHeight)) /
      Math.max(1, containedWidth(stageW, stageH));

    let targetLeft = 0;
    let targetTop = 0;
    if (leftProductImage) {
      for (
        let el: HTMLElement | null = leftProductImage;
        el && el !== frame;
        el = el.offsetParent as HTMLElement | null
      ) {
        targetLeft += el.offsetLeft;
        targetTop += el.offsetTop;
      }
      const targetW = leftProductImage.offsetWidth;
      const targetH = leftProductImage.offsetHeight;
      const size = Math.min(targetW, targetH);
      localsX = targetLeft + targetW / 2 - wrapStage.offsetLeft - stageW / 2 - size * 0.05;
      localsY = targetTop + targetH / 2 - wrapStage.offsetTop - stageH / 2 + size * 0.043;
      localsScale =
        (1.12 * containedWidth(targetW, targetH)) / Math.max(1, containedWidth(stageW, stageH));
    }
    dirty = false;
  };

  // ------------------------------------------------------------------ frame
  const render = () => {
    rafId = 0;
    if (!cinematic) {
      setNavScene(
        location.getBoundingClientRect().top <= 110
          ? 'location'
          : about.getBoundingClientRect().top <= 110
            ? 'about'
            : menu.getBoundingClientRect().top <= 110
              ? 'menu'
              : 'home',
      );
      return;
    }

    if (dirty) {
      measure();
      lastPosition = -1;
    }

    const offset = window.scrollY - runTop;
    const stopIndex = sceneAtStop(offset);
    if (!tween && stopIndex !== -1) currentScene = stopIndex;
    wheelActive = offset >= -2 && (offset <= stops[3] + 2 || wheelFired);

    const pos = stopIndex === -1 ? offset : stops[stopIndex];
    if (pos === lastPosition) return;

    const me = clamp01(pos / firstStop);
    const de = clamp01((pos - stops[1]) / (stops[2] - stops[1]));
    const Ne = clamp01((pos - stops[2]) / (stops[3] - stops[2]));
    const travel = ramp(de, 0.29, 0.6);
    const exit = ramp(Ne, 0.08, 0.58);
    const isMutton = hero.dataset.product === 'mutton';
    const localsTravel = isMutton ? ramp(de, 0.12, 0.6) : travel;
    const menuOut = ramp(de, 0.02, 0.62);
    const localOut = ramp(Ne, 0.02, 0.64);
    const localAlpha = ramp(de, 0.26, 0.98);
    const locationAlpha = ramp(Ne, 0.36, 0.88);

    setVar('back-dark', `${ramp(de, 0.12, 0.66) * 100}%`);
    setVar('back-yellow', `${ramp(Ne, 0.18, 0.7) * 100}%`);
    setVar('menu-out', String(1 - menuOut));
    setVar('local-alpha', String(localAlpha));
    setVar('local-out', String(1 - localOut));
    setVar('local-filter', blurFilter(11 * (1 - ramp(de, 0.38, 0.97) + localOut), localAlpha > 0 && localOut < 1));
    setVar('local-exit', `${exit * 13}vw`);
    setVar('classic-alpha', String(ramp(de, isMutton ? 0.39 : 0.69, isMutton ? 0.78 : 0.81)));
    setVar('box-x', `${(1 - ramp(de, 0.29, 0.85)) * 8}vw`);
    setVar('box-scale', String(0.93 + 0.07 * ramp(de, 0.29, 0.85)));
    setVar('location-alpha', String(locationAlpha));
    setVar('location-filter', blurFilter((1 - locationAlpha) * 10, locationAlpha > 0));
    setVar('location-y', `${(1 - locationAlpha) * 16}px`);
    setVar('footer-alpha', String(ramp(Ne, 0.72, 0.99)));
    setVar('footer-y', `${(1 - ramp(Ne, 0.72, 0.99)) * 25}px`);
    setVar('review-reveal', String(ramp(de, 0.57, 0.97)));

    const stageAlpha = 1 - ramp(de, isMutton ? 0.14 : 0.69, isMutton ? 0.52 : 0.81);
    setVar('stage-alpha', String(stageAlpha));

    setData(menu, 'sceneVisible', String(me > 0.28 && menuOut < 1));
    setData(about, 'sceneVisible', String(localAlpha > 0 && localOut < 1));
    setData(location, 'sceneVisible', String(locationAlpha > 0));
    about.inert = de < 0.94 || Ne > 0.08;
    location.inert = Ne < 0.93;
    lastPosition = pos;

    const jr = ramp(me, 0.13, 0.94);
    const heroFade = ramp(me, 0.02, 0.68);
    const menuIn = ramp(me, 0.28, 0.89);
    const menuDetail = ramp(me, 0.49, 0.97);

    setVar('wrap-x', `${featureX * jr + (isMutton ? -frameWidth * 0.045 : localsX - featureX) * localsTravel}px`);
    setVar('wrap-y', `${featureY * jr + (isMutton ? 0 : localsY - featureY) * localsTravel}px`);
    setVar('wrap-scale', String(1 + (featureScale - 1) * jr + (isMutton ? 0 : localsScale - featureScale) * localsTravel));
    setVar('wrap-angle', `${-4 * jr + (isMutton ? 0 : 23 * travel)}deg`);
    setVar('red-alpha', String(1 - ramp(me, 0.13, 0.79)));

    const heroFilter =
      heroFade === 0
        ? 'none'
        : heroFade === 1
          ? 'opacity(0)'
          : `blur(${(16 * heroFade).toFixed(2)}px) opacity(${1 - heroFade})`;
    setVar('hero-filter', heroFilter);
    hero.classList.toggle('motion-hidden', me >= 0.79);
    setVar('menu-alpha', String(menuIn));
    setVar('menu-filter', blurFilter(12 * (1 - menuIn) + menuOut * 13, menuIn > 0 && menuOut < 1));
    setVar('menu-detail', String(menuDetail));

    const navCream = `${100 * Math.max(ramp(Ne, 0.51, 0.82), ramp(me, 0.46, 0.82) * (1 - ramp(de, 0.3, 0.61)))}%`;
    if (topbar.style.getPropertyValue('--nav-cream') !== navCream) {
      topbar.style.setProperty('--nav-cream', navCream);
    }
    setData(run, 'travelling', String(me > 0.015));
    setData(run, 'menuReady', String(me >= 0.93 && de < 0.09));
    menu.inert = me < 0.93 || de >= 0.09;
    for (const el of introAndSelector) el.inert = me > 0.07;

    setNavScene(Ne >= 0.58 ? 'location' : de >= 0.49 ? 'about' : me >= 0.59 ? 'menu' : 'home');
  };

  const scheduleFrame = () => {
    if (!rafId) rafId = requestAnimationFrame(render);
  };

  // -------------------------------------------------------------- tweening
  const killTween = () => {
    if (tween) {
      tween.kill();
      tween = null;
    }
    wheelTarget = null;
    window.clearTimeout(snapTimer);
    snapTarget = null;
    wheelFired = false;
    lastWheelTime = -Infinity;
    wheelAccum = 0;
  };

  const goToScene = (target: number) => {
    if (wheelTarget?.to === target) return;
    if (dirty) measure();
    const from = tween ? tweenValue : scenePosition(window.scrollY - runTop);
    if (tween) {
      tween.kill();
      tween = null;
    }
    snapTarget = null;
    window.clearTimeout(snapTimer);

    const direction = Math.sign(target - from);
    if (!direction) {
      wheelTarget = null;
      currentScene = target;
      window.scrollTo({ top: scrollTopFor(target), behavior: 'instant' });
      return;
    }

    const start = direction > 0 ? Math.floor(from) : Math.ceil(from);
    wheelTarget = { from: start, to: target, direction };
    tweenValue = from;

    const duration = Math.max(0.18, TRAVEL_DURATION[Math.min(start, target)] * Math.abs(target - from));
    const startedAt = performance.now();
    let raf = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - startedAt) / (duration * 1000));
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      tweenValue = from + (target - from) * eased;
      if (dirty) measure();
      window.scrollTo({ top: scrollTopFor(tweenValue), behavior: 'instant' });
      scheduleFrame();
      if (t < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }
      tween = null;
      wheelTarget = null;
      currentScene = target;
      const hash = SCENE_HASHES[target];
      if ((SCENE_HASHES as readonly string[]).includes(window.location.hash) && window.location.hash !== hash) {
        window.history.replaceState(window.history.state, '', hash);
      }
    };

    tween = {
      kill: () => {
        cancelled = true;
        cancelAnimationFrame(raf);
      },
    };
    raf = requestAnimationFrame(tick);
  };

  const scheduleSnap = (delay = WHEEL_GAP) => {
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => {
      snapTarget = null;
      if (dirty) measure();
      const offset = window.scrollY - runTop;
      if (offset > 1 && offset < stops[3] - 1 && sceneAtStop(offset) === -1) {
        goToScene(Math.round(scenePosition(offset)));
      }
    }, delay);
  };

  const navigateHash = (hash: string, smooth: boolean) => {
    const index = (SCENE_HASHES as readonly string[]).indexOf(hash);
    if (index === -1) return;
    const section = [hero, menu, about, location][index];

    if (!cinematic) {
      section.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
      return;
    }

    if (dirty) measure();
    const pos = scenePosition(window.scrollY - runTop);
    const adjacent = index >= Math.floor(pos) && index <= Math.ceil(pos);
    if (smooth && (adjacent || (Number.isInteger(pos) && Math.abs(index - pos) === 1))) {
      goToScene(index);
      return;
    }

    killTween();
    const target = scrollTopFor(index);
    snapTarget = smooth ? target : null;
    if (snapTarget !== null && !hasScrollEnd) scheduleSnap();
    window.scrollTo({ top: target, behavior: smooth ? 'smooth' : 'instant' });
  };

  // --------------------------------------------------------------- handlers
  const onWheel = (event: WheelEvent) => {
    if (!wheelActive) return;
    if (
      event.defaultPrevented ||
      !event.cancelable ||
      event.ctrlKey ||
      event.shiftKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      !event.deltaY
    ) {
      return;
    }

    if (snapTarget !== null) {
      if (Math.abs(window.scrollY - snapTarget) > 2) return;
      snapTarget = null;
    }

    const direction = Math.sign(event.deltaY);
    for (const node of event.composedPath()) {
      if (!(node instanceof HTMLElement) || node === document.body) break;
      if (!/^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY)) continue;
      const max = node.scrollHeight - node.clientHeight;
      if (max > 1) {
        if (direction < 0 ? node.scrollTop <= 0 : node.scrollTop >= max - 1) event.preventDefault();
        return;
      }
    }

    if (dirty) measure();
    const offset = window.scrollY - runTop;
    if (!tween && (offset < -2 || offset > stops[3] + 2)) return;

    const now = performance.now();
    if (now - lastWheelTime > WHEEL_GAP) {
      wheelFired = false;
      wheelAccum = 0;
    }
    lastWheelTime = now;

    const pos = scenePosition(offset);
    const nextScene =
      wheelTarget?.from ??
      (Number.isInteger(pos) ? pos + direction : direction > 0 ? Math.ceil(pos) : Math.floor(pos));
    if (!wheelTarget && !wheelFired && (nextScene < 0 || nextScene > LAST_SCENE)) return;

    event.preventDefault();
    if (wheelTarget?.direction === direction || (!wheelTarget && wheelFired)) {
      wheelAccum = 0;
      return;
    }
    if (Math.sign(wheelAccum) !== direction) wheelAccum = 0;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? frameHeight : 1;
    wheelAccum += event.deltaY * unit;
    if (Math.abs(wheelAccum) >= WHEEL_STEP * (tween ? 1.4 : 1)) {
      wheelFired = true;
      wheelAccum = 0;
      goToScene(nextScene);
    }
  };

  const onScrollEnd = () => {
    if (!cinematic || tween) return;
    snapTarget = null;
    const offset = window.scrollY - runTop;
    if (offset > 1 && offset < stops[3] - 1 && sceneAtStop(offset) === -1) scheduleSnap();
  };

  const onScroll = () => {
    scheduleFrame();
    if (!cinematic || tween) return;
    const offset = window.scrollY - runTop;
    if (snapTarget !== null && Math.abs(window.scrollY - snapTarget) <= 2) snapTarget = null;
    if (hasScrollEnd) {
      if (snapTarget === null && offset > 1 && offset < stops[3] - 1 && sceneAtStop(offset) === -1) {
        scheduleSnap(SNAP_DELAY);
      }
    } else if (snapTarget !== null || (offset > 1 && offset < stops[3] - 1 && sceneAtStop(offset) === -1)) {
      scheduleSnap();
    }
  };

  const onResize = () => {
    const atCurrent =
      cinematic &&
      !tween &&
      snapTarget === null &&
      Math.abs(window.scrollY - runTop - stops[currentScene]) <= 2;
    dirty = true;
    if (atCurrent && cinematicQuery.matches) {
      measure();
      window.scrollTo({ top: scrollTopFor(currentScene), behavior: 'instant' });
    }
    scheduleFrame();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!cinematic || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('a,button,input,select,textarea,[contenteditable],[role="button"],[role="slider"]')
    ) {
      return;
    }
    if (!['PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) return;
    for (
      let el = target instanceof HTMLElement ? target : null;
      el && el !== document.body;
      el = el.parentElement
    ) {
      if (/^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) {
        return;
      }
    }
    if (dirty) measure();
    const pos = scenePosition(window.scrollY - runTop);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? LAST_SCENE
          : event.key === 'PageUp'
            ? Math.ceil(pos) - 1
            : Math.floor(pos) + 1;
    if (next < 0 || next > LAST_SCENE) return;
    event.preventDefault();
    if (!event.repeat) navigateHash(SCENE_HASHES[next], true);
  };

  const onPopState = () => navigateHash(window.location.hash || '#home', false);

  const clickHost: HTMLElement | Document = root.parentElement ?? document;
  const onClick = (event: Event) => {
    const mouse = event as MouseEvent;
    const link = (mouse.target as Element | null)?.closest<HTMLAnchorElement>(
      'a[href="#menu"],a[href="#home"],a[href="#about"],a[href="#location"]',
    );
    if (
      !link ||
      !cinematic ||
      mouse.defaultPrevented ||
      mouse.metaKey ||
      mouse.ctrlKey ||
      mouse.shiftKey ||
      mouse.altKey
    ) {
      return;
    }
    mouse.preventDefault();
    if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash);
    navigateHash(link.hash, true);
  };

  const applyMode = () => {
    killTween();
    wheelActive = false;
    cinematic = cinematicQuery.matches && !staticMode;
    navScene = '';
    topbar.classList.toggle('cinematic-header', cinematic);
    root.toggleAttribute('data-cinematic', cinematic);
    dirty = true;

    if (cinematic) {
      render();
      scheduleSnap();
      return;
    }

    delete run.dataset.travelling;
    delete run.dataset.menuReady;
    menu.inert = false;
    for (const el of introAndSelector) el.inert = false;
    about.inert = false;
    location.inert = false;
    render();
    hero.classList.remove('motion-hidden');
  };

  // ------------------------------------------------------------------ setup
  const resizeObserver = !staticMode ? new ResizeObserver(onResize) : null;
  if (resizeObserver) {
    resizeObserver.observe(frame);
    resizeObserver.observe(featureWrap);
    if (leftProductImage) resizeObserver.observe(leftProductImage);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (!staticMode) {
    document.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    cinematicQuery.addEventListener('change', applyMode);
  }
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('popstate', onPopState);
  clickHost.addEventListener('click', onClick);

  applyMode();
  if (cinematic) {
    initialRaf = requestAnimationFrame(() => {
      if (window.location.hash) navigateHash(window.location.hash, false);
      else scheduleSnap();
    });
  }

  const refresh = () => {
    dirty = true;
    lastPosition = -1;
    scheduleFrame();
  };

  const destroy = () => {
    resizeObserver?.disconnect();
    cancelAnimationFrame(rafId);
    cancelAnimationFrame(initialRaf);
    killTween();
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('scrollend', onScrollEnd);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('popstate', onPopState);
    clickHost.removeEventListener('click', onClick);
    cinematicQuery.removeEventListener('change', applyMode);

    topbar.classList.remove('cinematic-header', 'on-about', 'on-location');
    topbar.style.removeProperty('--nav-cream');
    root.removeAttribute('data-cinematic');
    delete run.dataset.travelling;
    delete run.dataset.menuReady;
    hero.classList.remove('motion-hidden');
    for (const el of [menu, about, location, ...introAndSelector]) el.inert = false;
    for (const [name, targets] of Object.entries(varTargets)) {
      for (const el of targets) el.style.removeProperty(`--${name}`);
    }
    varCache.clear();
  };

  return { destroy, refresh };
}
