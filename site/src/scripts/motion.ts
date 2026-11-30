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

    // Reveal on scroll
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) =>
        gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08, overwrite: true }),
    });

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

initMotion();
