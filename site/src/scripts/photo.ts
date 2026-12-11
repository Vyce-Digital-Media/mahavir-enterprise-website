// Image helpers shared by pages and client scripts. Keep this file free of data imports.

/** Alt text for a product photo, e.g. "Ashwagandha (Withania somnifera)". */
export function photoAlt(p: { name: string; botanical?: string }): string {
  return p.botanical ? `${p.name} (${p.botanical})` : p.name;
}

/**
 * src/srcset for an image path. A path without an extension is a processed client
 * image under /images/sections/ with -sm (640w) and -lg (1200w) files.
 */
export function imgAttrs(image: string): { src: string; srcset?: string } {
  if (/\.[a-z0-9]+$/i.test(image)) return { src: image };
  return { src: `${image}-lg.webp`, srcset: `${image}-sm.webp 640w, ${image}-lg.webp 1200w` };
}
