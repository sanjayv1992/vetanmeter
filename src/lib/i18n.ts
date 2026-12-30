export type Lang = 'en' | 'hi';

export interface Copy {
  badgeUnofficial: string;
  inputsHeading: string;
  payLevel: string;
  customBasicLabel: string;
  basicCell: string;
  currentBasic: string;
  cityClass: string;
  cityX: string;
  cityY: string;
  cityZ: string;
  cityQuarters: string;
  cityCustomPct: string;
  cityCustomAmt: string;
  customHraPctLabel: string;
  customHraAmtLabel: string;
  hraModeFixed: string;
  hraModeSlab: string;
  hraModeCustomPct: string;
  hraFixedHint: string;
  taBoxLabel: string;
  taModeNone: string;
  taModeFixed: string;
  taModeAuto: string;
  taNoneHint: string;
  taFixedHint: string;
  optionalDedLabel: string;
  secEarnings: string;
  secDeductions: string;
  secRetirement: string;
  higherTpta: string;
  pensionScheme: string;
  daCurrent: string;
  advancedOptions: string;
  doubleTaPwd: string;
  taOptedOut: string;
  staffCarFixed: string;
  includeCghs: string;
  cgegisLabel: string;
  profTaxLabel: string;
  otherAllowances: string;
  otherAllowancesHint: string;
  addAllowance: string;
  allowanceNamePlaceholder: string;
  removeAllowance: string;
  totalOtherAllowances: string;
  scaleOtherAllowances: string;
  otherDeductions: string;
  gpfPercent: string;
  taxRegime: string;
  taxNew: string;
  taxOld: string;
  oldDeductions: string;
  includeTax: string;
  fitmentTitle: string;
  fitmentSubtitle: string;
  daResetLabel: string;
  daResetStandard: string;
  daResetSeparate: string;
  projectedDa: string;
  hraProjection: string;
  hraReset24168: string;
  hraKeep302010: string;
  hraKeepCurrentAmt: string;
  hraCustom: string;
  taProjection: string;
  taKeep7th: string;
  taScale: string;
  round100: string;
  kpiCurrent: string;
  kpiProjected: string;
  kpiHike: string;
  perMonth: string;
  perYear: string;
  breakdownTitle: string;
  colComponent: string;
  col7th: string;
  col8th: string;
  colChange: string;
  rowBasic: string;
  rowDa: string;
  rowHra: string;
  rowTa: string;
  rowOtherAllow: string;
  rowGross: string;
  rowPension: string;
  rowCghs: string;
  rowCgegis: string;
  rowProfTax: string;
  rowOtherDed: string;
  rowTax: string;
  rowTotalDed: string;
  rowNet: string;
  rowEmployerBonus: string;
  rowAfterPension: string;
  rowTotalPensionDeposit: string;
  npsCardTitle: string;
  npsRuleBadge: string;
  npsBaseLabel: string;
  npsEmpLabel: string;
  npsGovtLabel: string;
  npsTotalLabel: string;
  npsAfterCutLabel: string;
  npsExcludedHint: string;
  npsFormulaNote: string;
  insightTitle: string;
  chartTitle: string;
  shareWhatsApp: string;
  copySummary: string;
  copied: string;
  printSlip: string;
  resetDefaults: string;
  privacyNote: string;
  stickyCurrent: string;
  stickyProjected: string;
}

export const COPY: Record<Lang, Copy> = {
  en: {
    badgeUnofficial: '8th CPC projections are illustrative estimates — official fitment factor not yet notified (as of Dec 2026).',
    inputsHeading: 'Your Current 7th CPC Profile',
    payLevel: 'Pay Level (7th CPC)',
    customBasicLabel: 'Manual Basic Pay (₹)',
    basicCell: 'Cell / Basic Pay',
    currentBasic: 'Basic Pay',
    cityClass: 'Posting City (HRA)',
    cityX: 'X Class — Metro (30%)',
    cityY: 'Y Class — Tier-2 (20%)',
    cityZ: 'Z Class — Other (10%)',
    cityQuarters: 'Govt Quarters (0%)',
    cityCustomPct: 'Custom HRA (%) — Enter yourself',
    cityCustomAmt: 'Custom HRA (₹) — Fixed amount',
    customHraPctLabel: 'Enter Your HRA (%)',
    customHraAmtLabel: 'HRA (₹/month — Fixed Amount)',
    hraModeFixed: 'Fixed ₹',
    hraModeSlab: 'City %',
    hraModeCustomPct: 'Custom %',
    hraFixedHint: 'Type your exact monthly HRA (e.g. 3000, 4000) — not % of salary',
    taBoxLabel: 'Transport Allowance (TA)',
    taModeNone: 'None / ₹0',
    taModeFixed: 'Fixed ₹',
    taModeAuto: 'TPTA Auto',
    taNoneHint: 'TA is NOT added unless you select Fixed ₹ or TPTA Auto.',
    taFixedHint: 'Enter your monthly TA in ₹ (kept fixed in 8th CPC unless scaled).',
    optionalDedLabel: 'Other Optional Deductions (turn ON only if on your slip)',
    secEarnings: 'Earnings',
    secDeductions: 'Deductions',
    secRetirement: 'Retirement Fund (Outside Slip)',
    higherTpta: 'Higher TPTA City (19 major cities)',
    pensionScheme: 'Pension Scheme',
    daCurrent: 'Current DA (%)',
    advancedOptions: 'Advanced Allowances, Deductions & Tax Settings',
    doubleTaPwd: 'Double TA (Divyangjan / PwD)',
    taOptedOut: 'No TA (Official Car / Opted Out)',
    staffCarFixed: 'Level 14+ Fixed TA (₹15,750)',
    includeCghs: 'Include CGHS deduction',
    cgegisLabel: 'CGEGIS (₹/month)',
    profTaxLabel: 'Professional Tax (₹/month)',
    otherAllowances: 'Other Allowances (₹/month)',
    otherAllowancesHint: 'Tap a quick button or add any allowance with its name and monthly ₹ amount',
    addAllowance: '+ Add Allowance',
    allowanceNamePlaceholder: 'Allowance name (e.g. Medical, Dress)',
    removeAllowance: 'Remove allowance',
    totalOtherAllowances: 'Total Other Allowances',
    scaleOtherAllowances: 'Also scale Other Allowances by 8th CPC factor',
    otherDeductions: 'Other Deductions / Licence Fee (₹)',
    gpfPercent: 'GPF Contribution (% of Basic)',
    taxRegime: 'Income Tax Regime (TY 2026-27)',
    taxNew: 'New Regime (Default)',
    taxOld: 'Old Regime',
    oldDeductions: 'Old Regime Deductions / Exemptions (₹/yr)',
    includeTax: 'Deduct est. TDS from Net In-Hand',
    fitmentTitle: '8th Pay Commission Fitment Factor',
    fitmentSubtitle: 'Drag the slider or tap a scenario widely discussed by unions & analysts',
    daResetLabel: 'DA Merger / Reset Rule',
    daResetStandard: 'Reset DA to 0% (Standard CPC)',
    daResetSeparate: 'Keep / Custom Starting DA%',
    projectedDa: '8th CPC Starting DA (%)',
    hraProjection: '8th CPC HRA Slabs',
    hraReset24168: 'Reset 24 / 16 / 8% (Standard)',
    hraKeep302010: 'Keep 30 / 20 / 10%',
    hraKeepCurrentAmt: 'Keep same HRA (₹)',
    hraCustom: 'Custom %',
    taProjection: 'Transport Allowance (TA)',
    taKeep7th: 'Keep 7th CPC base',
    taScale: 'Scale base by factor',
    round100: 'Round new Basic Pay to nearest ₹100',
    kpiCurrent: 'Current 7th CPC In-Hand',
    kpiProjected: '8th CPC Est. In-Hand',
    kpiHike: 'Estimated Monthly Hike',
    perMonth: '/ month',
    perYear: '/ year',
    breakdownTitle: 'Side-by-Side Salary Slip Comparison',
    colComponent: 'Component',
    col7th: '7th CPC (Now)',
    col8th: '8th CPC (Est.)',
    colChange: 'Change',
    rowBasic: 'Basic Pay',
    rowDa: 'Dearness Allowance (DA)',
    rowHra: 'House Rent Allowance (HRA)',
    rowTa: 'Transport Allowance (TA)',
    rowOtherAllow: 'Other Allowances',
    rowGross: 'Gross Monthly Salary',
    rowPension: 'Employee Pension / GPF',
    rowCghs: 'CGHS Subscription',
    rowCgegis: 'CGEGIS Insurance',
    rowProfTax: 'Professional Tax',
    rowOtherDed: 'Other Deductions',
    rowTax: 'Est. Monthly Tax (TDS)',
    rowTotalDed: 'Total Deductions',
    rowNet: 'Net In-Hand Salary',
    rowEmployerBonus: 'Employer Pension Bonus (Outside Slip)',
    rowAfterPension: 'Salary After Pension Cut (Before Other Ded.)',
    rowTotalPensionDeposit: 'Total Monthly Deposited in Account',
    npsCardTitle: 'NPS / Pension Deduction & Monthly Deposit',
    npsRuleBadge: 'Only Basic + DA · Not on HRA / Allowances',
    npsBaseLabel: 'Pension Base (Basic + DA)',
    npsEmpLabel: 'Your Deduction (10%)',
    npsGovtLabel: 'Govt Contribution',
    npsTotalLabel: 'Total Deposited / Month',
    npsAfterCutLabel: 'Salary after cut',
    npsExcludedHint: 'HRA, TA & Other Allowances are NOT included in NPS deduction.',
    npsFormulaNote: 'Calculated strictly on Basic Pay + DA only (HRA, TA & Other Allowances excluded).',
    insightTitle: 'Why Real Hike ≠ Raw Fitment Factor',
    chartTitle: 'Projected In-Hand Across Fitment Factors',
    shareWhatsApp: 'Share on WhatsApp',
    copySummary: 'Copy Summary',
    copied: 'Copied!',
    printSlip: 'Print / PDF Slip',
    resetDefaults: 'Reset',
    privacyNote: '100% private: all calculations run inside your browser. Nothing is uploaded.',
    stickyCurrent: 'Now',
    stickyProjected: '8th Est.',
  },
  hi: {
    badgeUnofficial: '8वें वेतन आयोग के आँकड़े केवल अनुमानित हैं — सरकार द्वारा आधिकारिक फिटमेंट फैक्टर अभी तय नहीं हुआ है (दिसंबर 2026 तक)।',
    inputsHeading: 'आपका वर्तमान 7th CPC वेतन विवरण',
    payLevel: 'पे लेवल (7th CPC)',
    customBasicLabel: 'अपना मूल वेतन लिखें (₹)',
    basicCell: 'सेल / मूल वेतन (Basic Pay)',
    currentBasic: 'मूल वेतन',
    cityClass: 'शहर श्रेणी (HRA के लिए)',
    cityX: 'X श्रेणी — मेट्रो (30%)',
    cityY: 'Y श्रेणी — बड़े शहर (20%)',
    cityZ: 'Z श्रेणी — अन्य (10%)',
    cityQuarters: 'सरकारी क्वार्टर (0%)',
    cityCustomPct: 'कस्टम HRA (%) — खुद लिखें',
    cityCustomAmt: 'कस्टम HRA (₹) — सीधी राशि लिखें',
    customHraPctLabel: 'अपना HRA (%) लिखें',
    customHraAmtLabel: 'HRA (₹/माह — सीधी राशि)',
    hraModeFixed: 'सीधी राशि ₹',
    hraModeSlab: 'शहर %',
    hraModeCustomPct: 'कस्टम %',
    hraFixedHint: 'अपना असली मासिक HRA ₹ में लिखें (जैसे 3000, 4000) — यह % से नहीं निकाला जाता',
    taBoxLabel: 'परिवहन भत्ता / TA',
    taModeNone: 'नहीं / ₹0',
    taModeFixed: 'सीधी राशि ₹',
    taModeAuto: 'TPTA ऑटो',
    taNoneHint: 'TA अपने-आप नहीं जोड़ा गया है — ज़रूरत हो तभी ऊपर चुनें।',
    taFixedHint: 'अपना मासिक TA ₹ में लिखें (8th CPC में भी यही रहेगा जब तक बढ़ाया न जाए)।',
    optionalDedLabel: 'अन्य वैकल्पिक कटौतियाँ (सिर्फ़ वही चुनें जो आपकी स्लिप में हों)',
    secEarnings: 'कमाई (Earnings)',
    secDeductions: 'कटौतियाँ (Deductions)',
    secRetirement: 'रिटायरमेंट फ़ंड (स्लिप से अलग)',
    higherTpta: 'हायर TPTA शहर (19 प्रमुख शहर)',
    pensionScheme: 'पेंशन योजना',
    daCurrent: 'वर्तमान DA (%)',
    advancedOptions: 'अतिरिक्त भत्ते, कटौतियाँ और टैक्स सेटिंग्स',
    doubleTaPwd: 'डबल TA (दिव्यांगजन / PwD)',
    taOptedOut: 'TA नहीं (सरकारी वाहन / Opt-out)',
    staffCarFixed: 'लेवल 14+ फिक्स्ड TA (₹15,750)',
    includeCghs: 'CGHS कटौती जोड़ें',
    cgegisLabel: 'CGEGIS बीमा (₹/माह)',
    profTaxLabel: 'प्रोफेशनल टैक्स (₹/माह)',
    otherAllowances: 'अन्य भत्ते / Other Allowances (₹/माह)',
    otherAllowancesHint: 'नीचे बटन दबाकर अपना कोई भी भत्ता नाम और मासिक ₹ राशि के साथ जोड़ें',
    addAllowance: '+ नया भत्ता जोड़ें',
    allowanceNamePlaceholder: 'भत्ते का नाम (जैसे मेडिकल, वर्दी)',
    removeAllowance: 'भत्ता हटाएँ',
    totalOtherAllowances: 'कुल अन्य भत्ते',
    scaleOtherAllowances: 'अन्य भत्ते भी 8th CPC फैक्टर से बढ़ाएँ',
    otherDeductions: 'अन्य कटौतियाँ / लाइसेंस शुल्क (₹)',
    gpfPercent: 'GPF योगदान (मूल वेतन का %)',
    taxRegime: 'इनकम टैक्स रिजीम (TY 2026-27)',
    taxNew: 'न्यू रिजीम (डिफ़ॉल्ट)',
    taxOld: 'ओल्ड रिजीम',
    oldDeductions: 'ओल्ड रिजीम छूट / कटौती (₹/वर्ष)',
    includeTax: 'अनुमानित TDS वेतन से घटाएँ',
    fitmentTitle: '8वाँ वेतन आयोग फिटमेंट फैक्टर',
    fitmentSubtitle: 'स्लाइडर खिसकाएँ या चर्चित फिटमेंट फैक्टर चुनकर तुरंत बढ़ोतरी देखें',
    daResetLabel: 'DA मर्जर / रीसेट नियम',
    daResetStandard: 'DA को 0% रीसेट करें (मानक नियम)',
    daResetSeparate: 'अलग / कस्टम DA% रखें',
    projectedDa: '8th CPC शुरुआती DA (%)',
    hraProjection: '8th CPC HRA दरें',
    hraReset24168: '24 / 16 / 8% रीसेट (मानक)',
    hraKeep302010: '30 / 20 / 10% रखें',
    hraKeepCurrentAmt: 'समान HRA राशि (₹) रखें',
    hraCustom: 'कस्टम %',
    taProjection: 'परिवहन भत्ता (TA)',
    taKeep7th: '7th CPC बेस रखें',
    taScale: 'फैक्टर से बढ़ाएँ',
    round100: 'नया मूल वेतन ₹100 के गुणक में गोल करें',
    kpiCurrent: 'वर्तमान 7th CPC इन-हैंड',
    kpiProjected: '8th CPC अनुमानित इन-हैंड',
    kpiHike: 'अनुमानित मासिक बढ़ोतरी',
    perMonth: '/ माह',
    perYear: '/ वर्ष',
    breakdownTitle: 'सैलरी स्लिप तुलना (7th बनाम 8th CPC)',
    colComponent: 'मद (Component)',
    col7th: '7th CPC (अभी)',
    col8th: '8th CPC (अनुमान)',
    colChange: 'अंतर',
    rowBasic: 'मूल वेतन (Basic Pay)',
    rowDa: 'महँगाई भत्ता (DA)',
    rowHra: 'मकान किराया भत्ता (HRA)',
    rowTa: 'परिवहन भत्ता (TA)',
    rowOtherAllow: 'अन्य भत्ते',
    rowGross: 'सकल मासिक वेतन (Gross)',
    rowPension: 'कर्मचारी पेंशन / GPF',
    rowCghs: 'CGHS योगदान',
    rowCgegis: 'CGEGIS बीमा',
    rowProfTax: 'प्रोफेशनल टैक्स',
    rowOtherDed: 'अन्य कटौतियाँ',
    rowTax: 'अनुमानित मासिक टैक्स (TDS)',
    rowTotalDed: 'कुल कटौतियाँ',
    rowNet: 'हाथ में वेतन (Net In-Hand)',
    rowEmployerBonus: 'सरकार का पेंशन योगदान (स्लिप से अलग)',
    rowAfterPension: 'NPS/पेंशन कटौती के बाद वेतन (अन्य कटौती से पहले)',
    rowTotalPensionDeposit: 'हर माह खाते में कुल जमा (Total Deposit)',
    npsCardTitle: 'NPS / पेंशन कटौती और खाते में कुल जमा राशि',
    npsRuleBadge: 'केवल Basic + DA · HRA / भत्तों से नहीं',
    npsBaseLabel: 'पेंशन गणना आधार (Basic + DA)',
    npsEmpLabel: 'आपकी कटौती (10%)',
    npsGovtLabel: 'सरकार का योगदान',
    npsTotalLabel: 'कुल मासिक जमा (खाते में)',
    npsAfterCutLabel: 'कटौती के बाद वेतन',
    npsExcludedHint: 'HRA, TA या अन्य किसी भी भत्ते से NPS नहीं कटता है।',
    npsFormulaNote: 'यह केवल Basic Pay + DA पर गणना है (HRA, TA व अन्य भत्ते इसमें शामिल नहीं हैं)।',
    insightTitle: 'असली वेतन बढ़ोतरी फिटमेंट फैक्टर से कम क्यों दिखती है?',
    chartTitle: 'अलग-अलग फिटमेंट फैक्टर पर अनुमानित वेतन',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    copySummary: 'सारांश कॉपी करें',
    copied: 'कॉपी हो गया!',
    printSlip: 'प्रिंट / PDF स्लिप',
    resetDefaults: 'रीसेट',
    privacyNote: '100% सुरक्षित: सारी गणना आपके ब्राउज़र में होती है। कोई डेटा बाहर नहीं भेजा जाता।',
    stickyCurrent: 'अभी',
    stickyProjected: '8th अनुमान',
  },
};
