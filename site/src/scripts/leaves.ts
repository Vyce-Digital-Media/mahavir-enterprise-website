// Falling leaves for the home hero: a few small leaves drifting down with a gentle sway.
// Decorative only. Off for "reduce motion", paused when the hero is off screen, fewer on phones.
// Pure CSS transforms (see .leaf in global.css), so it runs on the GPU with no animation library.

const SHAPES = [
  '<path d="M2 22C2 10 10 2 22 2c0 12-8 20-20 20z"/><path d="M3 21 15 9" class="rib"/>',
  '<path d="M12 1c5 5 6 14 0 22C6 15 7 6 12 1z"/><path d="M12 4v18" class="rib"/>',
  '<path d="M4 21C2 12 8 4 20 4c0 10-6 17-16 17z"/><path d="M5 20 16 8" class="rib"/>',
];
const COLOURS = ['#3E781E', '#2E651A', '#5E8F2F', '#7BA542'];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function initLeaves(): void {
  const layer = document.querySelector<HTMLElement>('[data-leaves]');
  if (!layer || layer.childElementCount) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const host = layer.parentElement!;
  const count = window.innerWidth < 768 ? 6 : 12;
  const setHeight = () => layer.style.setProperty('--fall', `${host.offsetHeight + 80}px`);
  setHeight();
  new ResizeObserver(setHeight).observe(host);

  for (let i = 0; i < count; i++) {
    const leaf = document.createElement('span');
    leaf.className = 'leaf';
    const d = rand(12, 22);
    leaf.style.cssText = [
      `--x:${((i + rand(0.1, 0.9)) / count) * 100}%`,
      `--size:${rand(12, 26).toFixed(1)}px`,
      `--dur:${d.toFixed(1)}s`,
      // Negative delay: leaves start part-way down so the hero never looks empty or crowded.
      `--delay:${(-rand(0, d)).toFixed(1)}s`,
      `--sway:${rand(18, 48).toFixed(0)}px`,
      `--sway-dur:${rand(3, 5.5).toFixed(1)}s`,
      `--spin:${rand(-160, 160).toFixed(0)}deg`,
      `--alpha:${rand(0.5, 0.8).toFixed(2)}`,
    ].join(';');
    leaf.innerHTML = `<svg viewBox="0 0 24 24" fill="${COLOURS[i % COLOURS.length]}">${SHAPES[i % SHAPES.length]}</svg>`;
    layer.append(leaf);
  }

  // Pause while the hero is off screen; stop entirely if the visitor turns on "reduce motion".
  new IntersectionObserver(([e]) => layer.classList.toggle('is-paused', !e.isIntersecting)).observe(host);
  reduce.addEventListener?.('change', (e) => { if (e.matches) layer.replaceChildren(); });
}
