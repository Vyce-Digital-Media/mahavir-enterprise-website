// About page copy, taken from the client's docs:
// "Mahavir website data.docx" (sections 02–05) and "Mahavir enterprise content.docx".
import { site } from './home';

export const about = {
  header: {
    eyebrow: 'About Mahavir Enterprise',
    title: 'Rooted in Botanicals. Built on Experience.',
    intro: 'Mahavir Enterprise has built its business around botanical and standardised herbs, with a long-standing presence in the sourcing and supply of medicinal plant materials.',
    image: '/images/stock/stock-why-1.jpg',
    alt: 'Dense green forest canopy in Gujarat',
  },
  story: [
    'Our work brings together experience with botanical materials, relationships across the sourcing network, and an understanding of what customers need when they depend on consistent access to herbal raw materials.',
    'Our experienced team collects high-quality raw materials from deep forest areas under personal supervision. These materials are stored under specific conditions to maintain their quality and integrity. A dedicated team of research scholars selects medicinal plants according to pharmacopoeial standards and makes sure each herb and its species is correctly identified.',
    'To make transportation, communication and distribution easier, we have also established a branch office in Ahmedabad.',
  ],
  quote: 'Understand the material, know its source and supply it with care.',
  values: [
    { title: 'Know the Source', text: 'Collection close to the forest, carried out in the appropriate harvesting season under personal supervision.' },
    { title: 'Correct Identification', text: 'Medicinal plants selected according to pharmacopoeial standards, with attention to the correct botanical species.' },
    { title: 'Careful Handling', text: 'Fresh, clean materials, kept under specific and suitable storage conditions.' },
    { title: 'Reliable Supply', text: 'Ready stock, competitive prices and safe, reliable packaging for customers across India.' },
  ],
  chhotaUdepur: {
    title: 'Closer to India’s botanical source',
    text: 'Our collection centre is in Chhota Udepur, Gujarat, a region surrounded by nearly 200 km of wild forest. It places our team close to a rich botanical ecosystem, and to raw herbal materials at their source.',
    points: [
      { title: 'Rich Botanical Region', text: 'Access to a diverse range of medicinal and botanical herbs.' },
      { title: 'Seasonal Sourcing', text: 'Collection carried out with attention to the appropriate season.' },
      { title: 'Source-Level Experience', text: 'Our team stays closely involved in collection and selection.' },
    ],
    image: '/images/stock/stock-sus-2.jpg',
    alt: 'Workers sorting dried herbs at a collection centre',
  },
  identification: {
    title: 'Botanical identity matters',
    text: 'Two plants can share a similar common name and still belong to different species. For medicinal herbs, the correct botanical identity matters. Mahavir identifies medicinal plants according to relevant pharmacopoeial standards and selects the correct species.',
  },
  gap: 'As part of our continuous development, Good Agricultural Practices (GAP) have been initiated, to further improve the quality of medicinal herbs.',
  locations: site.offices.map((o) => ({
    ...o,
    text: o.label === 'Collection Centre' ? 'Where herbs are collected, identified and stored.' : 'Our branch for communication, transportation and distribution.',
    map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}`,
  })),
};
