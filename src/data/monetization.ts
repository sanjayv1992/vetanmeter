// Central monetization configuration.
// Keep ADSENSE_CLIENT empty until Google AdSense approves your custom domain.
export const MONETIZATION_CONFIG = {
  adsenseClient: import.meta.env.PUBLIC_ADSENSE_CLIENT ?? '',
  enableAffiliateCards: true,
  upiSupportId: '', // Optional: e.g. 'yourname@upi' to show a subtle "Support VetanMeter" link
};

export interface AffiliateOffer {
  id: string;
  tagEn: string;
  tagHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  ctaEn: string;
  ctaHi: string;
  href: string;
  context: 'home-loan' | 'tax-filing' | 'nps-invest' | 'term-cover';
}

// Replace hrefs with your own approved affiliate tracking links (Cuelinks / EarnKaro / Direct)
export const AFFILIATE_OFFERS: AffiliateOffer[] = [
  {
    id: 'govt-home-loan',
    tagEn: 'Sponsored · Partner Guide',
    tagHi: 'प्रायोजित · पार्टनर जानकारी',
    titleEn: 'Check Govt Employee Home Loan Eligibility',
    titleHi: 'सरकारी कर्मचारी होम लोन पात्रता जानें',
    descEn: 'Central & State govt staff often qualify for lower interest rates and longer tenures. Compare before applying.',
    descHi: 'केंद्र और राज्य कर्मचारियों को अक्सर कम ब्याज दर और बेहतर होम लोन शर्तें मिलती हैं। तुलना करके सही विकल्प चुनें।',
    ctaEn: 'Compare Guides →',
    ctaHi: 'जानकारी देखें →',
    href: '/guides/new-vs-old-tax-regime-2026-27/',
    context: 'home-loan',
  },
  {
    id: 'itr-filing',
    tagEn: 'Tax Season Helper',
    tagHi: 'टैक्स प्लानिंग सहायता',
    titleEn: 'Save Tax Under Tax Year 2026-27 Rules',
    titleHi: 'टैक्स वर्ष 2026-27 के तहत टैक्स बचाएँ',
    descEn: 'Compare New Regime (₹12.75L nil-tax rule) vs Old Regime deductions before submitting Form 12BB to your DDO.',
    descHi: 'डीडीओ को डिक्लेरेशन देने से पहले न्यू रिजीम (₹12.75 लाख टैक्स-फ्री) और ओल्ड रिजीम की तुलना करें।',
    ctaEn: 'Open Tax Tool →',
    ctaHi: 'टैक्स टूल खोलें →',
    href: '/tax-calculator/',
    context: 'tax-filing',
  },
];
