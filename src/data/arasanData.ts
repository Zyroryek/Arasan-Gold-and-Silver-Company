export type ServiceType =
  | 'Gold Buying'
  | 'Silver Buying'
  | 'Doorstep Enquiry'
  | 'General Enquiry';

export const BRAND = {
  name: 'ARASAN GOLD & SILVER BUYING COMPANY',
  shortName: 'ARASAN',
  tamilName: 'அரசன் தங்கம் மற்றும் வெள்ளி விற்பனையகம்',
  tagline: 'THE ART OF TIMELESS GOLD.',
  pillars: 'Trust. Transparency. Genuine Value.',
  gstin: '33ACNFA5761D1ZI',
  experienceYears: 15,
  satisfiedCustomers: 10000,
  addressLines: [
    'No. 148, 2nd Floor,',
    'Salem Complex,',
    'Hope College Bus Stop,',
    'Peelamedu,',
    'Coimbatore – 641004,',
    'Tamil Nadu, India.',
  ],
  fullAddress:
    'No. 148, 2nd Floor, Salem Complex, Hope College Bus Stop, Peelamedu, Coimbatore – 641004, Tamil Nadu, India.',
  mapsQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=No.+148+2nd+Floor+Salem+Complex+Hope+College+Bus+Stop+Peelamedu+Coimbatore+641004+Tamil+Nadu+India',
  phones: [
    { display: '+91 99448 89242', href: 'tel:+919944889242' },
    { display: '+91 98653 38398', href: 'tel:+919865338398' },
  ],
  whatsapp: {
    display: '+91 99448 89242',
    number: '919944889242',
    directUrl:
      'https://wa.me/919944889242?text=Hello%20ARASAN%20Gold%20%26%20Silver%20Buying%20Company%2C%20I%20would%20like%20to%20enquire%20about%20selling%20gold%20or%20silver.',
  },
  emblemSrc: '/images/arasan-emblem.png',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Gold Buying', href: '#gold-buying' },
  { label: 'Silver Buying', href: '#silver-buying' },
  { label: 'Our Process', href: '#our-process' },
  { label: 'Contact', href: '#contact' },
] as const;

export interface HeroStoryCue {
  id: string;
  start: number;
  end: number;
  headline: string;
  accentWord?: string;
  position: 'left-center' | 'upper-left';
}

/**
 * Timed strictly to the uploaded 14.957s ARASAN brand film (1920x1080, 24 FPS).
 * All website overlays clear cleanly at 12.1s, well before the original ARASAN logo
 * and "THE ART OF TIMELESS GOLD" final frame reveal (~12.7s–14.957s).
 */
export const HERO_STORY_CUES: HeroStoryCue[] = [
  {
    id: 'raw-origin',
    start: 0.15,
    end: 1.75,
    headline: 'Value begins within.',
    accentWord: 'within.',
    position: 'left-center',
  },
  {
    id: 'gold-nugget',
    start: 1.85,
    end: 2.95,
    headline: 'Precious by nature.',
    accentWord: 'nature.',
    position: 'upper-left',
  },
  {
    id: 'molten-gold',
    start: 3.1,
    end: 4.65,
    headline: 'Value through precision.',
    accentWord: 'precision.',
    position: 'left-center',
  },
  {
    id: 'mould-transformation',
    start: 4.8,
    end: 7.25,
    headline: 'Every detail matters.',
    accentWord: 'matters.',
    position: 'upper-left',
  },
  {
    id: 'craftsmanship',
    start: 7.45,
    end: 10.65,
    headline: 'Crafted with experience.',
    accentWord: 'experience.',
    position: 'upper-left',
  },
  {
    id: 'finished-necklace',
    start: 10.85,
    end: 12.15,
    headline: 'The art of timeless gold.',
    accentWord: 'timeless gold.',
    position: 'upper-left',
  },
];

// Timestamp (seconds) where ALL website chrome clears so the original ARASAN reveal is 100% unobstructed
export const FINAL_REVEAL_CLEAR_TIME = 12.25;

export interface BuyingCategory {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  serviceType: ServiceType;
  enquiryPrompt: string;
}

export const GOLD_CATEGORIES: BuyingCategory[] = [
  {
    id: 'gold-bangles',
    title: 'Gold Bangles',
    subtitle: 'Traditional & everyday bangles evaluated with precision weighing',
    image: '/src/assets/images/gold_bangles_editorial_1796752006772.jpg',
    alt: 'Traditional gold bangles resting on a smooth neutral stone plinth',
    serviceType: 'Gold Buying',
    enquiryPrompt: 'I would like to enquire about selling gold bangles.',
  },
  {
    id: 'gold-necklaces',
    title: 'Gold Necklaces',
    subtitle: 'Heritage and contemporary necklaces assessed transparently',
    image: '/src/assets/images/gold_necklaces_editorial_1796752007500.jpg',
    alt: 'Ornate traditional gold necklace on pale travertine stone',
    serviceType: 'Gold Buying',
    enquiryPrompt: 'I would like to enquire about selling a gold necklace.',
  },
  {
    id: 'gold-rings',
    title: 'Gold Rings',
    subtitle: 'Solid gold rings and bands inspected by experienced professionals',
    image: '/src/assets/images/gold_rings_editorial_1796752032250.jpg',
    alt: 'Classic solid gold rings arranged on a warm grey stone slab',
    serviceType: 'Gold Buying',
    enquiryPrompt: 'I would like to enquire about selling gold rings.',
  },
  {
    id: 'gold-coins',
    title: 'Gold Coins',
    subtitle: 'Minted gold coins and other gold ornaments evaluated with care',
    image: '/src/assets/images/gold_coins_editorial_1796752008610.jpg',
    alt: 'Pure minted gold coins stacked cleanly on a pale grey stone pedestal',
    serviceType: 'Gold Buying',
    enquiryPrompt: 'I would like to enquire about selling gold coins or other gold ornaments.',
  },
];

export const SILVER_CATEGORIES: BuyingCategory[] = [
  {
    id: 'silver-ornaments',
    title: 'Silver Ornaments',
    subtitle: 'Anklets, chains, and silver articles evaluated with clarity and care',
    image: '/src/assets/images/silver_ornaments_editorial_1796752035265.jpg',
    alt: 'Traditional sterling silver anklets and silver ornaments on a white ceramic surface',
    serviceType: 'Silver Buying',
    enquiryPrompt: 'I would like to enquire about selling silver ornaments.',
  },
  {
    id: 'silver-coins',
    title: 'Silver Coins',
    subtitle: 'Pure silver coins weighed precisely with transparent valuation',
    image: '/src/assets/images/silver_coins_editorial_1796752029915.jpg',
    alt: 'Pure minted silver coins arranged on a matte white porcelain plinth',
    serviceType: 'Silver Buying',
    enquiryPrompt: 'I would like to enquire about selling silver coins.',
  },
];

export interface TrustQuality {
  id: string;
  title: string;
  detail: string;
  icon: 'clock' | 'users' | 'award' | 'scale' | 'eye' | 'coins' | 'zap' | 'home' | 'shield';
}

export const TRUST_QUALITIES: TrustQuality[] = [
  {
    id: 'experience',
    title: '15 Years of Experience',
    detail: 'Deep domain expertise guiding every gold and silver evaluation in Coimbatore.',
    icon: 'clock',
  },
  {
    id: 'customers',
    title: '10,000+ Satisfied Customers',
    detail: 'Built steadily through clear communication and dependable service.',
    icon: 'users',
  },
  {
    id: 'evaluation',
    title: 'Professional Evaluation',
    detail: 'Handled attentively by highly experienced professionals from start to finish.',
    icon: 'award',
  },
  {
    id: 'weighing',
    title: 'Precision Weighing',
    detail: 'Accurate measurement conducted clearly in your presence.',
    icon: 'scale',
  },
  {
    id: 'valuation',
    title: 'Transparent Valuation',
    detail: 'Straightforward explanation of every step so you always know where you stand.',
    icon: 'eye',
  },
  {
    id: 'rates',
    title: 'Genuine Rates',
    detail: 'Fair, honest buying value rooted in integrity rather than vague promises.',
    icon: 'coins',
  },
  {
    id: 'response',
    title: 'Quick Response',
    detail: 'Prompt, seamless assistance from your very first enquiry.',
    icon: 'zap',
  },
  {
    id: 'doorstep',
    title: 'Doorstep Service',
    detail: 'Convenient doorstep service available upon enquiry with our team.',
    icon: 'home',
  },
  {
    id: 'registered',
    title: 'State-Registered Company',
    detail: 'Registered enterprise operating with full accountability (GSTIN: 33ACNFA5761D1ZI).',
    icon: 'shield',
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Connect',
    description: 'Contact Arasan with your gold or silver buying enquiry.',
  },
  {
    number: '02',
    title: 'Evaluate',
    description: 'Our professionals evaluate the items with precision weighing.',
  },
  {
    number: '03',
    title: 'Transparent Valuation',
    description: 'Receive clear, straightforward information about the valuation.',
  },
  {
    number: '04',
    title: 'Complete',
    description: 'Proceed seamlessly with the buying process at your pace.',
  },
];

export const SERVICE_TYPE_OPTIONS: ServiceType[] = [
  'Gold Buying',
  'Silver Buying',
  'Doorstep Enquiry',
  'General Enquiry',
];
