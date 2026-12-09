export const SITE_CONFIG = {
  name: 'Manyoni Ridge',
  tagline: 'Intimate Luxury in the Wild',
  description: 'Experience intimate luxury at Manyoni Ridge Safari Lodge. Boutique accommodation in the heart of Manyoni Private Game Reserve, KwaZulu-Natal. Opening April 2027.',
  opening: 'April 2027',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.manyoniridge.com',
} as const;

export const CONTACT = {
  phone: '+27 (0)82 892 0598',
  phoneLink: 'tel:+27828920598',
  email: 'enquiries@manyoniridge.com',
  emailLink: 'mailto:enquiries@manyoniridge.com',
  location: 'Manyoni Private Game Reserve, North-Eastern KwaZulu-Natal, South Africa',
} as const;

/**
 * Experiences the lodge has chosen to hide. They are unpublished in WordPress;
 * these slugs redirect to /activities (next.config.ts) and are kept out of the
 * sitemap even when the bundled fallback data is used.
 */
export const HIDDEN_ACTIVITY_SLUGS = ['pangolin-experiences', 'spa-services'];

export const BOOKING_ENGINE_URL =
  process.env.NEXT_PUBLIC_BOOKING_ENGINE_URL ??
  'https://book.nightsbridge.com/40281?startdate=2027-05-01';

export const DOWNLOADS = {
  brochure: { href: '/pdfs/new/manyoni-brochure-2027.pdf', label: 'Brochure' },
  factSheet: { href: '/pdfs/new/manyoni-fact-sheet-2027.pdf', label: 'Fact Sheet' },
  rateSheet: { href: '/pdfs/new/manyoni-rate-sheet-2027-2028.pdf', label: '2027/2028 Rate Sheet' },
  termsAndConditions: { href: '/pdfs/new/manyoni-terms-conditions-2027.pdf', label: 'Terms & Conditions' },
} as const;

export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/manyoniridge',
  facebook: 'https://facebook.com/manyoniridge',
  tripadvisor: 'https://tripadvisor.com/manyoniridge',
} as const;

export const NAV_LINKS = [
  { href: '/accommodations', label: 'Accommodation' },
  { href: '/activities', label: 'Experiences' },
  { href: '/main-lodge', label: 'Facilities' },
  { href: '/reserve', label: 'Reserve' },
  { href: '/rates', label: 'Rates' },
] as const;

export const MOBILE_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/accommodations', label: 'Villas' },
  { href: '/main-lodge', label: 'Main Lodge' },
  { href: '/activities', label: 'Experiences' },
  { href: '/reserve', label: 'The Reserve' },
  { href: '/dining', label: 'Dining' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/rates', label: 'Rates' },
  { href: '/faq', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
] as const;

export const FOOTER_LINKS = {
  experience: [
    { href: '/accommodations', label: 'Villas' },
    { href: '/main-lodge', label: 'Main Lodge' },
    { href: '/activities', label: 'Experiences' },
    { href: '/dining', label: 'Dining' },
    { href: '/reserve', label: 'The Reserve' },
  ],
  discover: [
    { href: '/about', label: 'About Us' },
    { href: '/gallery', label: 'Gallery' },
    { href: '/faq', label: 'FAQ' },
  ],
  plan: [
    { href: '/contact', label: 'Contact Us' },
    { href: '/rates', label: 'Rates & Packages' },
    { href: BOOKING_ENGINE_URL, label: 'Bookings' },
    { href: '/contact#directions', label: 'Getting Here' },
  ],
  downloads: [
    DOWNLOADS.brochure,
    DOWNLOADS.factSheet,
    DOWNLOADS.rateSheet,
    DOWNLOADS.termsAndConditions,
  ],
  legal: [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  ],
} as const;
