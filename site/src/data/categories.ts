// Overview pages for the product categories that don't have product lists yet.
// Draft copy for client review. When the client sends a product list, add it to the
// category here and the page can show it below the overview without a layout change.

export type Offer = { title: string; text: string };
export type CategoryPage = {
  slug: string;
  title: string;
  /** Short name used in the enquiry form ("I'm interested in ..."). */
  interest: string;
  seoTitle: string;
  description: string;
  intro: string;
  image: string;
  alt: string;
  offersTitle: string;
  offers: Offer[];
  /** Optional list of sub-categories shown as tiles (Health Formulations). */
  tiles?: string[];
  tilesTitle?: string;
  steps?: Offer[];
  enquiryType?: string;
  cta: { title: string; text: string };
};

export const categoryPages: CategoryPage[] = [
  {
    slug: 'powders-tea-cuts-tinctures',
    title: 'Powders, Tea Cuts & Tinctures',
    interest: 'Powders, Tea Cuts & Tinctures',
    seoTitle: 'Herbal Powders, Tea Cuts & Tinctures',
    description: 'Herbal powders, tea cuts and tinctures from Mahavir Enterprise, in ready-to-use formats for blending, brewing and formulation.',
    intro: 'Botanicals processed into ready-to-use formats for blending, brewing and formulation. Tell us the herb, the format and the specification you need.',
    image: '/images/sections/powders-tea-cuts-tinctures',
    alt: 'Dried tea cut herbs in a bowl beside tincture bottles',
    offersTitle: 'Three formats, one source',
    offers: [
      { title: 'Powders', text: 'Finely milled herb powders for capsules, tablets, blends and further processing. Mesh size discussed on enquiry.' },
      { title: 'Tea Cuts', text: 'Cut and sifted herbs for herbal teas, infusions and decoctions, with an even cut size.' },
      { title: 'Tinctures', text: 'Liquid herbal preparations for formulation and traditional use. Strength and base discussed on enquiry.' },
    ],
    cta: { title: 'Need a herb in a specific format?', text: 'Ask us about powders, tea cuts or tinctures for any herb on our raw materials list.' },
  },
  {
    slug: 'health-formulations',
    title: 'Health Formulations',
    interest: 'Health Formulations',
    seoTitle: 'Herbal Health Formulations',
    description: 'Herbal formulation concepts from Mahavir Enterprise across twelve health categories. Detailed formulations shared on enquiry; custom formulations available.',
    intro: 'Formulation concepts organised by health category. Detailed formulations are shared on enquiry, and custom formulations can be developed for your brand.',
    image: '/images/sections/health-formulations',
    alt: 'Fresh herbs with a stone mortar and pestle',
    offersTitle: 'How we can help',
    offers: [
      { title: 'Ready concepts', text: 'Formulation concepts in each category, shared with ingredient details on enquiry.' },
      { title: 'Custom development', text: 'Formulations adapted or built for your product, dosage form and market.' },
      { title: 'Ingredients from one source', text: 'The botanicals behind each formulation, supplied from our own range.' },
    ],
    tilesTitle: 'Explore by health category',
    tiles: ['Liver Health', 'Sleep Support', 'Sports Nutrition', 'Energy & Performance', 'Joint Health', "Women's Health", "Men's Health", 'Immunity', 'Digestive Health', 'Weight Management', 'Brain & Cognitive Health', 'Heart Health'],
    enquiryType: 'Custom formulation',
    cta: { title: 'Need a formulation for a specific requirement?', text: 'Detailed formulations are shared on enquiry. Custom formulations are available.' },
  },
  {
    slug: 'branded-ingredients',
    title: 'Clinically Studied Branded Ingredients',
    interest: 'Clinically Studied Branded Ingredients',
    seoTitle: 'Clinically Studied Branded Ingredients',
    description: 'Imported, research-backed branded botanical extracts from Mahavir Enterprise for nutraceutical and health products. Studies and documents shared on request.',
    intro: 'Imported, research-backed branded botanical extracts for nutraceutical and health products. Product details and supporting studies are shared on request.',
    image: '/images/sections/branded-ingredients',
    alt: 'Herbal capsules and softgels beside a botanical extract',
    offersTitle: 'Backed by research',
    offers: [
      { title: 'Imported branded extracts', text: 'Research-backed branded ingredients for makers of nutraceutical and health products.' },
      { title: 'Studies on request', text: 'Our team can share the available studies and technical documents for each ingredient.' },
      { title: 'Help choosing', text: 'Tell us your application and target claim, and we will suggest suitable ingredients.' },
    ],
    cta: { title: 'Looking for detailed research data?', text: 'Our team can share clinical studies and technical documentation on request.' },
  },
  {
    slug: 'co2-extracts-oleoresins',
    title: 'CO₂ Extracts & Oleoresins',
    interest: 'CO2 Extracts & Oleoresins',
    seoTitle: 'CO₂ Extracts & Oleoresins',
    description: 'Botanical CO₂ extracts and oleoresins from Mahavir Enterprise for food, flavour, nutraceutical and personal care applications.',
    intro: 'Concentrated botanical extracts and oleoresins for food, flavour, nutraceutical and personal care applications.',
    image: '/images/sections/co2-extracts-oleoresins',
    alt: 'Amber botanical oil in a glass dropper bottle',
    offersTitle: 'Concentrated botanical actives',
    offers: [
      { title: 'CO₂ extracts', text: 'Extracted with carbon dioxide, a clean process that leaves no solvent residue.' },
      { title: 'Oleoresins', text: 'Concentrated spice and herb oleoresins for flavour and functional use.' },
      { title: 'Matched to your need', text: 'Share your target strength and application, and we will help source or develop it.' },
    ],
    cta: { title: 'Need a specific extract or oleoresin?', text: 'We can help source or develop it to your requirements.' },
  },
  {
    slug: 'debittered-phytochemicals',
    title: 'Debittered Phytochemicals',
    interest: 'Debittered Phytochemicals',
    seoTitle: 'Debittered Phytochemicals',
    description: 'Debittered botanical extracts from Mahavir Enterprise with an improved taste profile, for foods, beverages and supplements.',
    intro: 'Botanical actives processed to reduce bitterness, so they are easier to use in foods, beverages and supplements.',
    image: '/images/sections/debittered-phytochemicals',
    alt: 'Fine extract powder in a bowl with green leaves',
    offersTitle: 'Better taste, same botanical',
    offers: [
      { title: 'Improved taste profile', text: 'Reduced bitterness for products that are easier to take every day.' },
      { title: 'Wider use', text: 'Easier to add to beverages, chewables and functional foods.' },
      { title: 'Sample requests welcome', text: 'Ask for samples and specifications to evaluate in your own product.' },
    ],
    enquiryType: 'Sample request',
    cta: { title: 'Interested in our debittered range?', text: 'Connect with us for sample requests and detailed specifications.' },
  },
  {
    slug: 'rnd-technical-support',
    title: 'R&D, Custom Formulation & Technical Support',
    interest: 'R&D & Custom Formulation',
    seoTitle: 'R&D, Custom Formulation & Technical Support',
    description: 'Custom formulation, sampling and technical documentation from Mahavir Enterprise, from concept to commercial product.',
    intro: 'From concept to commercial product, our team supports you with custom formulation, sampling and technical documentation.',
    image: '/images/sections/rnd-technical-support',
    alt: 'Researcher testing a green botanical extract in a laboratory',
    offersTitle: 'Support at every stage',
    offers: [
      { title: 'Custom formulations', text: 'Formulations built around your product, dosage form and target market.' },
      { title: 'R&D support', text: 'Help selecting the right botanical and the right grade for your application.' },
      { title: 'Sampling', text: 'Evaluate materials in your own process before you scale.' },
      { title: 'Documentation', text: 'Specifications and technical documents to support your quality and regulatory work.' },
    ],
    steps: [
      { title: 'Share your requirement', text: 'The product, application and quantities you have in mind.' },
      { title: 'We suggest a route', text: 'Suitable ingredients or a formulation approach.' },
      { title: 'Samples and documents', text: 'Evaluate before you commit.' },
      { title: 'Regular supply', text: 'Consistent material once you are ready to scale.' },
    ],
    enquiryType: 'Custom formulation',
    cta: { title: 'Discuss your requirement', text: 'Our team is here to support your product from idea to supply.' },
  },
];
