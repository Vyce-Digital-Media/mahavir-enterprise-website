import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const root = document.documentElement;

export function initMotion(): void {
  // Respect users who ask for less motion: show everything, animate nothing.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('motion-off');
    return;
  }
  try {
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('motion-ready');

    // Split headings into masked words so they can slide up line by line.
    gsap.utils.toArray<HTMLElement>('[data-split]').forEach(splitWords);

    // Reveal on scroll: fades ([data-reveal]), image wipes ([data-wipe]) and word slides ([data-split]).
    // A sweep also shows anything already in view or above the viewport (deep links like /#faq,
    // reloads part-way down), so the page never opens blank.
    const revealed = new WeakSet<Element>();
    const animateIn = (el: Element, delay: number, instant: boolean) => {
      const d = instant ? 0 : 1;
      if (el.hasAttribute('data-reveal')) gsap.to(el, { opacity: 1, y: 0, duration: 0.8 * d, delay, ease: 'power2.out', overwrite: 'auto' });
      if (el.hasAttribute('data-wipe')) gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.1 * d, delay, ease: 'power3.out' });
      if (el.hasAttribute('data-split')) gsap.to(el.querySelectorAll('.wi'), { y: 0, yPercent: 0, duration: 0.9 * d, delay, ease: 'power3.out', stagger: instant ? 0 : 0.04 });
    };
    const show = (els: Element[]) => {
      const fresh = els.filter((el) => !revealed.has(el));
      fresh.forEach((el) => revealed.add(el));
      if (!fresh.length) return;
      // Above the viewport: show instantly. In view: animate, with a short capped stagger.
      const above = fresh.filter((el) => el.getBoundingClientRect().bottom <= 0);
      const inView = fresh.filter((el) => !above.includes(el));
      above.forEach((el) => animateIn(el, 0, true));
      const step = Math.min(0.08, 0.5 / Math.max(1, inView.length));
      inView.forEach((el, i) => animateIn(el, i * step, false));
    };
    const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal], [data-wipe], [data-split]');
    const sweep = () => show(reveals.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.95));
    ScrollTrigger.batch(reveals, { start: 'top 88%', onEnter: show, onEnterBack: show });
    sweep();
    requestAnimationFrame(sweep);
    window.addEventListener('load', sweep);
    window.addEventListener('hashchange', sweep);
    window.addEventListener('scroll', sweep, { passive: true });
    ScrollTrigger.addEventListener('refresh', sweep);

    // Touch devices have no hover: give cards their "lifted" state as they scroll into view.
    if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-inview', e.isIntersecting)), { rootMargin: '-25% 0px -25% 0px' });
      const watch = () => document.querySelectorAll('[data-lift]').forEach((el) => io.observe(el));
      watch();
      window.addEventListener('catalogue:render', watch);
    }

    // Slow parallax on framed images
    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: 4 }, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: img.parentElement ?? img, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // Journey line draws itself as the section scrolls
    gsap.utils.toArray<SVGPathElement>('path[data-draw]').forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: { trigger: path.closest('section') ?? path, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 },
      });
    });

    // Gentle tilt on category cards (pointer devices only)
    if (!window.matchMedia('(hover: none)').matches) {
      const MAX = 4;
      document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        gsap.set(card, { transformPerspective: 900 });
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * MAX * 2);
          rx(-py * MAX * 2);
        });
        card.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });
    }
  } catch (err) {
    console.warn('[motion] disabled:', err);
    root.classList.add('motion-off');
  }
}

/** Wraps each word of an element's text (keeping inline tags like <em>) in .w > .wi spans. */
function splitWords(el: HTMLElement): void {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    const parts = (node.textContent ?? '').split(/(\s+)/);
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
      const w = document.createElement('span'); w.className = 'w';
      const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = part;
      w.append(wi); frag.append(w);
    });
    node.replaceWith(frag);
  });
  el.setAttribute('aria-label', el.textContent?.replace(/\s+/g, ' ').trim() ?? '');
}

initMotion();
