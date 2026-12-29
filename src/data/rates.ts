export const SITE_CONFIG = {
  brandName: 'VetanMeter',
  brandHindi: 'वेतनमीटर',
  taglineEn: '7th CPC & 8th Pay Commission Salary Calculator',
  taglineHi: '7वाँ और 8वाँ वेतन आयोग सैलरी कैलकुलेटर',
  lastVerified: '29 December 2026',
  lastVerifiedHi: '29 दिसंबर 2026',
  contactEmail: 'hello@vetanmeter.example', // Replace with your real email before AdSense review
};

export const CURRENT_RATES = {
  daPercent: 63,
  daEffectiveFrom: '01 July 2026',
  daOrderRef: 'DoE OM No. 1/2(i)/2026-E.II(B), dated 29 Oct 2026',
  daExpectedJan2027: 64,
  commissionConstituted: '3 November 2025',
  commissionReportDue: 'May 2027 (Expected)',

  // HRA slabs as % of Basic Pay (7th CPC OM No. 2/5/2017-E.II(B))
  hraSlabsCurrent: { X: 30, Y: 20, Z: 10, quarters: 0 } as const, // DA > 50%
  hraSlabsMid: { X: 27, Y: 18, Z: 9, quarters: 0 } as const,      // DA 25%-50%
  hraSlabsBase: { X: 24, Y: 16, Z: 8, quarters: 0 } as const,     // DA < 25%
  hraMinFloorCurrent: { X: 5400, Y: 3600, Z: 1800, quarters: 0 } as const,

  // Transport Allowance base rates (7th CPC OM No. 21/5/2017-E.II(B))
  taBase: {
    level9Plus: { higher: 7200, other: 3600 },
    level3To8: { higher: 3600, other: 1800 },
    level1To2High: { higher: 3600, other: 1800 }, // Basic >= ₹24,200
    level1To2Low: { higher: 1350, other: 900 },   // Basic < ₹24,200
    staffCarFixedL14Plus: 15750,
  },

  // Pension contribution rates (% of Basic + DA)
  npsEmployeePct: 10,
  npsEmployerPct: 14,
  upsEmployeePct: 10,
  upsEmployerPct: 18.5, // Operational w.e.f. 1 April 2025
  upsMinPension: 10000,

  // CGHS flat monthly subscription by 7th CPC Level
  cghsByLevel: (levelNum: number): number => {
    if (levelNum <= 5) return 250;
    if (levelNum === 6) return 450;
    if (levelNum <= 11) return 650;
    return 1000;
  },

  // CGEGIS monthly subscription (Group C/D, B, A)
  cgegisDefaultByLevel: (levelNum: number): number => {
    if (levelNum <= 5) return 30;
    if (levelNum <= 9) return 60;
    return 120;
  },
};

export interface FitmentPreset {
  factor: number;
  labelEn: string;
  labelHi: string;
  noteEn: string;
  noteHi: string;
}

export const FITMENT_PRESETS: FitmentPreset[] = [
  { factor: 1.83, labelEn: '1.83x', labelHi: '1.83x', noteEn: 'Conservative estimate', noteHi: 'न्यूनतम अनुमान' },
  { factor: 1.92, labelEn: '1.92x', labelHi: '1.92x', noteEn: 'Moderate scenario', noteHi: 'मध्यम अनुमान' },
  { factor: 2.08, labelEn: '2.08x', labelHi: '2.08x', noteEn: 'Low-mid range', noteHi: 'कम-मध्यम स्तर' },
  { factor: 2.28, labelEn: '2.28x', labelHi: '2.28x', noteEn: 'Common analyst case', noteHi: 'प्रचलित विश्लेषक अनुमान' },
  { factor: 2.57, labelEn: '2.57x', labelHi: '2.57x', noteEn: '7th CPC benchmark', noteHi: '7वें वेतन का मानक' },
  { factor: 2.86, labelEn: '2.86x', labelHi: '2.86x', noteEn: 'Widely discussed', noteHi: 'सर्वाधिक चर्चित' },
  { factor: 3.00, labelEn: '3.00x', labelHi: '3.00x', noteEn: 'High projection', noteHi: 'उच्च अनुमान' },
  { factor: 3.83, labelEn: '3.83x', labelHi: '3.83x', noteEn: 'Union upper demand', noteHi: 'संगठन उच्च मांग' },
];

// Official 19 Higher TPTA Cities (UA) for Transport Allowance
export const HIGHER_TPTA_CITIES = [
  'Ahmedabad', 'Bengaluru', 'Chennai', 'Coimbatore', 'Delhi (NCR)',
  'Ghaziabad', 'Greater Mumbai', 'Hyderabad', 'Indore', 'Jaipur',
  'Kanpur', 'Kochi', 'Kolkata', 'Kozhikode', 'Lucknow',
  'Nagpur', 'Patna', 'Pune', 'Surat',
];

// Representative X Class (Metro, 50L+ population) cities
export const CLASS_X_CITIES = [
  'Ahmedabad', 'Bengaluru', 'Chennai', 'Delhi', 'Hyderabad',
  'Kolkata', 'Mumbai', 'Pune',
];

export interface DaHistoryRow {
  effectiveFrom: string;
  rate: number;
  change: number;
  note: string;
}

export const DA_HISTORY_7TH_CPC: DaHistoryRow[] = [
  { effectiveFrom: '01 Jan 2016', rate: 0, change: 0, note: '7th CPC implemented (DA reset to 0%)' },
  { effectiveFrom: '01 Jul 2016', rate: 2, change: 2, note: 'First 7th CPC DA installment' },
  { effectiveFrom: '01 Jan 2017', rate: 4, change: 2, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2017', rate: 5, change: 1, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2018', rate: 7, change: 2, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2018', rate: 9, change: 2, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2019', rate: 12, change: 3, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2019', rate: 17, change: 5, note: 'Pre-pandemic hike' },
  { effectiveFrom: '01 Jul 2021', rate: 28, change: 11, note: 'COVID freeze lifted (combined 3 installments)' },
  { effectiveFrom: '01 Jul 2021 (rev)', rate: 31, change: 3, note: 'July 2021 installment' },
  { effectiveFrom: '01 Jan 2022', rate: 34, change: 3, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2022', rate: 38, change: 4, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2023', rate: 42, change: 4, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2023', rate: 46, change: 4, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2024', rate: 50, change: 4, note: 'Crossed 50% — HRA jumped to 30/20/10%' },
  { effectiveFrom: '01 Jul 2024', rate: 53, change: 3, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2025', rate: 55, change: 2, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jul 2025', rate: 58, change: 3, note: 'Half-yearly revision' },
  { effectiveFrom: '01 Jan 2026', rate: 60, change: 2, note: 'Approved April 2026' },
  { effectiveFrom: '01 Jul 2026', rate: 63, change: 3, note: 'Current official rate (approved Oct 2026)' },
];

// Income Tax Slabs — Tax Year 2026-27 (Income-tax Act, 2025)
export const TAX_CONFIG_2026_27 = {
  cessPct: 4,
  newRegime: {
    standardDeduction: 75000,
    rebateLimit: 1200000,
    maxRebate: 60000,
    slabs: [
      { upto: 400000, rate: 0 },
      { upto: 800000, rate: 0.05 },
      { upto: 1200000, rate: 0.10 },
      { upto: 1600000, rate: 0.15 },
      { upto: 2000000, rate: 0.20 },
      { upto: 2400000, rate: 0.25 },
      { upto: Infinity, rate: 0.30 },
    ],
  },
  oldRegime: {
    standardDeduction: 50000,
    rebateLimit: 500000,
    maxRebate: 12500,
    slabs: [
      { upto: 250000, rate: 0 },
      { upto: 500000, rate: 0.05 },
      { upto: 1000000, rate: 0.20 },
      { upto: Infinity, rate: 0.30 },
    ],
  },
};
