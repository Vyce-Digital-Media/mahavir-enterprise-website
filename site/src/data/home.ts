// Home page content. Copy adapted from the client's docs:
// "Mahavir enterprise content.docx" and "Mahavir website data.docx".
// Items marked `draft: true` still need client review.
// Images under /images/stock/ are placeholders. Paths without an extension are the client's
// images under /images/sections/ (made by tools/process-client-images.mjs).

export const site = {
  name: 'Mahavir Enterprise',
  tagline: 'A Complete House of Botanical Herbs',
  email: 'info@mahavirenterprise.com',
  offices: [
    {
      label: 'Corporate Office',
      address: '208, Swati Appt., Nr. Nehrunagar Char Rasta, Ambavadi, Ahmedabad 380 015, Gujarat, India',
    },
    {
      label: 'Collection Centre',
      address: 'Station Road, Chhota Udepur, Dist. Baroda 391 165, Gujarat, India',
    },
  ],
};

export const nav = [
  { label: 'Products', href: '/botanical-raw-materials' },
  { label: 'Why Mahavir', href: '/#why' },
  { label: 'Quality', href: '/#quality' },
  { label: 'R&D', href: '/#rnd' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const hero = {
  eyebrow: 'Botanical Ingredients · Custom Formulations · R&D',
  title: 'A Complete House of Botanical Herbs',
  intro:
    'From the source of the herb to the hands of the customer, Mahavir Enterprise brings decades of experience in sourcing, identifying and supplying botanical herbs across India.',
  image: '/images/sections/hero-collage',
  alt: 'Arch-shaped collage of botanicals: pomegranate, ashwagandha root, turmeric, hibiscus, fenugreek, arjuna bark, ginger, amla and moringa',
  note: 'Free to enquire · Detailed specifications shared on request',
};

export const categories = [
  { title: 'Botanical Raw Materials', blurb: 'Indian, imported and Unani herbs, selected by species and season.', href: '/botanical-raw-materials', image: '/images/sections/botanical-raw-materials', alt: 'Green herbal powder in a wooden bowl with fresh leaves' },
  { title: 'Powders, Tea Cuts & Tinctures', blurb: 'Processed formats ready for further use and formulation.', href: '/powders-tea-cuts-tinctures', image: '/images/sections/powders-tea-cuts-tinctures', alt: 'Dried tea cut herbs in a bowl beside tincture bottles' },
  { title: 'Health Formulations', blurb: 'Formulation concepts across twelve health categories.', href: '/health-formulations', image: '/images/sections/health-formulations', alt: 'Fresh herbs with a stone mortar and pestle' },
  { title: 'Clinically Studied Branded Ingredients', blurb: 'Imported, research-backed branded extracts.', href: '/branded-ingredients', image: '/images/sections/branded-ingredients', alt: 'Herbal capsules and softgels beside a botanical extract' },
  { title: 'CO₂ Extracts & Oleoresins', blurb: 'Concentrated botanical actives with consistent quality.', href: '/co2-extracts-oleoresins', image: '/images/sections/co2-extracts-oleoresins', alt: 'Amber botanical oil in a glass dropper bottle' },
  { title: 'Debittered Phytochemicals', blurb: 'Botanical benefits with an improved taste profile.', href: '/debittered-phytochemicals', image: '/images/sections/debittered-phytochemicals', alt: 'Fine extract powder in a bowl with green leaves' },
  { title: 'R&D & Custom Formulation', blurb: 'Custom development, sampling and documentation support.', href: '/rnd-technical-support', image: '/images/sections/rnd-card', alt: 'Fresh leaves in a glass dish in a laboratory' },
];

export const why = {
  eyebrow: 'Why Mahavir',
  title: 'Experience that begins at the source',
  body: [
    'Mahavir is a traditional house specialising in standardised and botanical herbs, with decades of experience in supplying quality herbs across India.',
    'Our collection centre is in Chhota Udepur, Gujarat, a region surrounded by nearly 200 km of wild forest. It is one of the most suitable places in India for sourcing raw herbs, and our team collects them under personal supervision.',
  ],
  image: '/images/sections/forest-area',
  alt: 'Misty forest canopy around Chhota Udepur',
};

export const features = [
  { title: 'Seasonal Collection', text: 'Herbs collected under personal supervision during the appropriate harvesting season.' },
  { title: 'Species Identification', text: 'Medicinal plants identified according to pharmacopoeial standards by a dedicated team of research scholars.' },
  { title: 'Fresh & Clean Materials', text: 'Careful selection and handling for raw materials suitable for further use.' },
  { title: 'Ready Stock', text: 'Selected materials kept as ready stock to support timely requirements.' },
  { title: 'Careful Storage', text: 'Materials stored under specific conditions to maintain their quality and integrity.' },
];

export const journey = [
  { step: 'Chhota Udepur', caption: 'Our botanical roots' },
  { step: 'Forest Sourcing', caption: 'Close to the natural source' },
  { step: 'Seasonal Collection', caption: 'The right herb, the right season' },
  { step: 'Species Identification', caption: 'Knowing the botanical identity' },
  { step: 'Careful Handling', caption: 'Fresh and clean materials' },
  { step: 'Controlled Storage', caption: 'Maintaining suitable conditions' },
  { step: 'India-wide Supply', caption: 'Connecting source with customers' },
];

export const pillars = [
  { title: 'Quality & Transparency', text: 'Clear product specifications, appropriate quality checks and reliable technical information.', icon: 'shield' },
  { title: 'Pharmacopoeial Identification', text: 'Species verified by research scholars before material is accepted.', icon: 'leaf' },
  { title: 'Documentation on Request', text: 'Specifications and supporting documents shared with every serious enquiry.', icon: 'doc' },
  { title: 'Good Agricultural Practices', text: 'GAP initiatives have begun, to improve herb quality from the source itself.', icon: 'sprout' },
];

export const sustainability = {
  planet: {
    eyebrow: 'Responsible Operations',
    title: 'Respecting the forest that sustains us',
    text: 'Collecting in the right season and moving towards Good Agricultural Practices helps protect the regions our herbs come from.',
    image: '/images/sections/forest-path',
    alt: 'A path through a lush medicinal food forest with a wooden sign',
  },
  people: {
    eyebrow: 'People & Workplace',
    title: 'The people behind every herb',
    text: 'From forest collectors to our warehouse teams, we value safe working practices and long-term relationships with the people we work with.',
    image: '/images/sections/people-harvest',
    alt: 'Collectors harvesting herbs on a forest slope',
  },
};

export const rnd = {
  eyebrow: 'R&D & Technical Support',
  title: 'From ingredient to formulation',
  text: 'We support customers with custom formulation, sampling and documentation. You get the right botanical for your application, along with the technical information to use it well.',
  points: ['Custom formulation', 'Sampling before scale', 'Technical documentation', 'Specification matching'],
  image: '/images/sections/rnd-lab',
  alt: 'Researcher weighing botanical samples in the Mahavir R&D laboratory',
};

export const industries = ['Ayurveda', 'Unani', 'Nutraceuticals', 'Pharmaceuticals', 'Food & Beverage', 'Cosmetics & Personal Care'];

export const faqs = [
  { q: 'What kind of herbs does Mahavir supply?', a: 'We supply botanical and standardised herbs, including Indian, imported and Unani herbs, along with powders, extracts and formulation ingredients.', draft: true },
  { q: 'Where are your herbs sourced from?', a: 'Our collection centre is in Chhota Udepur, Gujarat, close to extensive forest areas. Herbs are collected under personal supervision during the appropriate season.', draft: true },
  { q: 'How do you ensure the correct species?', a: 'A dedicated team of research scholars identifies medicinal plants according to pharmacopoeial standards before they are accepted.', draft: true },
  { q: 'Can I request samples or specifications?', a: 'Yes. Send us your requirement and our team will share the relevant specifications and discuss sampling.', draft: true },
  { q: 'Do you support custom formulations?', a: 'Yes. Our R&D and technical support team can help with custom formulation development and documentation.', draft: true },
  { q: 'Where do you supply?', a: 'We supply across India from our offices in Ahmedabad and Chhota Udepur. Reach out for requirements outside India.', draft: true },
];

export const enquiry = {
  title: 'Looking for a specific herb or formulation?',
  text: 'Tell us what your business needs, and our team will help you find the right material.',
  cta: 'Send Your Requirement',
  href: '/contact',
};
