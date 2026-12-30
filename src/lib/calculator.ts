import { getLevelSpec } from '../data/payMatrix';
import { CURRENT_RATES, TAX_CONFIG_2026_27 } from '../data/rates';

export type CityClass = 'X' | 'Y' | 'Z' | 'quarters' | 'custom_percent' | 'custom_amount';
export type PensionScheme = 'NPS' | 'UPS' | 'OPS_GPF';
export type TaxRegime = 'NEW' | 'OLD';
export type HraProjectionMode = 'RESET_24_16_8' | 'KEEP_30_20_10' | 'KEEP_CURRENT_AMOUNT' | 'CUSTOM';
export type TaProjectionMode = 'KEEP_7TH_BASE' | 'SCALE_BY_FACTOR';

export interface CustomAllowanceItem {
  id: string;
  name: string;
  amount: number;
}

export type TaInputMode = 'none' | 'fixed' | 'tpta';

export interface SalaryInput {
  level: string;                  // '1'..'18', '13A', or 'custom'
  cellIndex: number;              // 1-based cell index
  customBasicPay?: number;
  daPercent: number;              // default 63
  cityClass: CityClass;
  customHraPercent?: number;      // used when cityClass === 'custom_percent'
  customHraAmount?: number;       // used when cityClass === 'custom_amount'
  taInputMode?: TaInputMode;      // 'none' | 'fixed' | 'tpta' (optional for backward compat)
  customTaAmount?: number;        // used when taInputMode === 'fixed'
  higherTptaCity: boolean;
  doubleTaPwd: boolean;
  taOptedOut?: boolean;
  staffCarFixedTa?: boolean;      // Level 14+ optional fixed ₹15,750
  pensionScheme: PensionScheme;
  gpfPercent: number;             // used if OPS_GPF (min 6% typical)
  includeCghs: boolean;
  cgegisAmount: number;
  profTaxMonthly: number;
  otherAllowancesMonthly: number;
  customAllowances?: CustomAllowanceItem[];
  otherDeductionsMonthly: number;
  taxRegime: TaxRegime;
  oldRegimeDeductions: number;    // 80C/80D/HRA/Home Loan etc.
  includeTaxInInHand: boolean;
}

export interface EighthCpcOptions {
  fitmentFactor: number;          // 1.50 .. 4.00
  roundBasicTo100: boolean;
  projectedDaPercent: number;     // default 0 (standard CPC reset)
  hraMode: HraProjectionMode;
  customHraPercent?: number;
  taMode: TaProjectionMode;
  scaleOtherAllowances?: boolean; // default false (fixed allowances stay unchanged)
}

export interface TaxResult {
  regime: TaxRegime;
  annualGross: number;
  standardDeduction: number;
  otherDeductions: number;
  taxableIncome: number;
  slabTaxBeforeRebate: number;
  rebate: number;
  marginalRelief: number;
  taxAfterRelief: number;
  cess: number;
  annualTax: number;
  monthlyTds: number;
  effectiveRatePct: number;
}

export interface SalaryBreakdown {
  basicPay: number;
  daPercent: number;
  daAmount: number;
  hraPercent: number;
  hraAmount: number;
  hraIsFixed: boolean;
  taBase: number;
  taAmount: number;
  taIsFixed?: boolean;
  otherAllowances: number;
  grossMonthly: number;
  grossAnnual: number;

  employeePensionContribution: number;
  employerPensionContribution: number;
  pensionBase: number;
  salaryAfterPension: number;
  totalPensionDepositMonthly: number;
  totalPensionDepositAnnual: number;
  cghs: number;
  cgegis: number;
  profTax: number;
  otherDeductions: number;
  tax: TaxResult;
  monthlyTaxDeducted: number;
  totalDeductions: number;
  netInHandMonthly: number;
  netInHandAnnual: number;
  totalPackageMonthly: number; // gross + employer pension
}

export interface ComparisonResult {
  current: SalaryBreakdown;
  projected: SalaryBreakdown;
  fitmentFactor: number;
  basicDiff: number;
  basicDiffPct: number;
  grossDiff: number;
  grossDiffPct: number;
  netDiffMonthly: number;
  netDiffAnnual: number;
  netDiffPct: number;
}

export interface ArrearsResult {
  months: number;
  grossArrears: number;
  pensionContributionShare: number;
  estimatedTaxableExtra: number;
  netLumpSumEstimate: number;
}

export interface PensionResult {
  scheme: 'UPS' | 'OPS' | 'NPS';
  currentBasicPension: number;
  currentDrAmount: number;
  currentTotalPension: number;
  projectedBasicPension: number;
  projectedDrAmount: number;
  projectedTotalPension: number;
  monthlyIncrease: number;
  annualIncrease: number;
  hikePct: number;
  familyPensionCurrent: number;
  familyPensionProjected: number;
}

export function formatINR(amount: number, showSign = false): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(abs);
  if (rounded < 0) return `−₹${formatted}`;
  if (showSign && rounded > 0) return `+₹${formatted}`;
  return `₹${formatted}`;
}

export function formatPct(pct: number, showSign = false): string {
  const abs = Math.abs(pct).toFixed(1);
  if (pct < 0) return `−${abs}%`;
  if (showSign && pct > 0) return `+${abs}%`;
  return `${abs}%`;
}

export function roundToNearest100(amount: number): number {
  return Math.round(amount / 100) * 100;
}

export function resolveBasicPay(input: SalaryInput): number {
  if (input.level === 'custom' && input.customBasicPay && input.customBasicPay > 0) {
    return Math.round(input.customBasicPay);
  }
  const spec = getLevelSpec(input.level);
  const safeIndex = Math.max(0, Math.min(spec.cells.length - 1, input.cellIndex - 1));
  return spec.cells[safeIndex];
}

export function resolveNumericLevel(level: string): number {
  if (level === 'custom') return 7;
  return getLevelSpec(level).numericLevel;
}

export function getHraPercentForDa(cityClass: CityClass, daPercent: number): number {
  if (cityClass === 'quarters' || cityClass === 'custom_percent' || cityClass === 'custom_amount') return 0;
  if (daPercent >= 50) return CURRENT_RATES.hraSlabsCurrent[cityClass];
  if (daPercent >= 25) return CURRENT_RATES.hraSlabsMid[cityClass];
  return CURRENT_RATES.hraSlabsBase[cityClass];
}

export function getBaseTaAmount(
  numericLevel: number,
  basicPay7th: number,
  higherTptaCity: boolean,
  doubleTaPwd: boolean,
  staffCarFixedTa?: boolean,
  taOptedOut?: boolean
): { base: number; isFixed: boolean } {
  if (taOptedOut) return { base: 0, isFixed: true };
  if (numericLevel >= 14 && staffCarFixedTa) {
    return { base: CURRENT_RATES.taBase.staffCarFixedL14Plus, isFixed: true };
  }

  let slab: { higher: number; other: number };
  if (numericLevel >= 9) {
    slab = CURRENT_RATES.taBase.level9Plus;
  } else if (numericLevel >= 3) {
    slab = CURRENT_RATES.taBase.level3To8;
  } else if (basicPay7th >= 24200) {
    slab = CURRENT_RATES.taBase.level1To2High;
  } else {
    slab = CURRENT_RATES.taBase.level1To2Low;
  }

  const base = (higherTptaCity ? slab.higher : slab.other) * (doubleTaPwd ? 2 : 1);
  return { base, isFixed: false };
}

function computeSlabTax(taxableIncome: number, slabs: ReadonlyArray<{ upto: number; rate: number }>): number {
  let prev = 0;
  let tax = 0;
  for (const slab of slabs) {
    if (taxableIncome <= prev) break;
    const chunk = Math.min(taxableIncome, slab.upto) - prev;
    tax += chunk * slab.rate;
    prev = slab.upto;
  }
  return tax;
}

export function calculateIncomeTax2026(
  annualGross: number,
  regime: TaxRegime,
  oldRegimeDeductions = 0
): TaxResult {
  const cfg = regime === 'NEW' ? TAX_CONFIG_2026_27.newRegime : TAX_CONFIG_2026_27.oldRegime;
  const standardDeduction = cfg.standardDeduction;
  const appliedOtherDed = regime === 'OLD' ? Math.max(0, oldRegimeDeductions) : 0;
  const taxableIncome = Math.max(0, annualGross - standardDeduction - appliedOtherDed);

  const rawSlabTax = computeSlabTax(taxableIncome, cfg.slabs);
  let rebate = 0;
  let marginalRelief = 0;

  if (taxableIncome <= cfg.rebateLimit) {
    rebate = Math.min(rawSlabTax, cfg.maxRebate);
  } else if (regime === 'NEW') {
    // Marginal relief ensures tax never exceeds income earned above ₹12,00,000
    const excessIncome = taxableIncome - cfg.rebateLimit;
    if (rawSlabTax > excessIncome) {
      marginalRelief = rawSlabTax - excessIncome;
    }
  }

  const taxAfterRelief = Math.max(0, rawSlabTax - rebate - marginalRelief);
  const cess = taxAfterRelief * (TAX_CONFIG_2026_27.cessPct / 100);
  const annualTax = Math.round(taxAfterRelief + cess);
  const monthlyTds = Math.round(annualTax / 12);
  const effectiveRatePct = annualGross > 0 ? (annualTax / annualGross) * 100 : 0;

  return {
    regime,
    annualGross: Math.round(annualGross),
    standardDeduction,
    otherDeductions: Math.round(appliedOtherDed),
    taxableIncome: Math.round(taxableIncome),
    slabTaxBeforeRebate: Math.round(rawSlabTax),
    rebate: Math.round(rebate),
    marginalRelief: Math.round(marginalRelief),
    taxAfterRelief: Math.round(taxAfterRelief),
    cess: Math.round(cess),
    annualTax,
    monthlyTds,
    effectiveRatePct,
  };
}

export function resolveOtherAllowances(input: SalaryInput): number {
  const listSum = (input.customAllowances ?? []).reduce(
    (acc, item) => acc + Math.max(0, Math.round(item.amount || 0)),
    0
  );
  const flatSum = Math.max(0, Math.round(input.otherAllowancesMonthly || 0));
  return listSum + flatSum;
}

export function calculate7thCpc(input: SalaryInput): SalaryBreakdown {
  const basicPay = resolveBasicPay(input);
  const numericLevel = resolveNumericLevel(input.level);
  const daPercent = Math.max(0, input.daPercent);
  const daAmount = Math.round(basicPay * (daPercent / 100));

  let hraPercent = 0;
  let hraAmount = 0;
  let hraIsFixed = false;
  if (input.cityClass === 'quarters') {
    hraPercent = 0;
    hraAmount = 0;
  } else if (input.cityClass === 'custom_percent') {
    hraPercent = Math.max(0, Math.min(100, input.customHraPercent ?? 0));
    hraAmount = Math.round(basicPay * (hraPercent / 100));
  } else if (input.cityClass === 'custom_amount') {
    hraAmount = Math.max(0, Math.round(input.customHraAmount ?? 0));
    hraPercent = basicPay > 0 ? Math.round((hraAmount / basicPay) * 1000) / 10 : 0;
    hraIsFixed = true;
  } else {
    hraPercent = getHraPercentForDa(input.cityClass, daPercent);
    const rawHra = Math.round(basicPay * (hraPercent / 100));
    const hraFloor = CURRENT_RATES.hraMinFloorCurrent[input.cityClass];
    hraAmount = Math.max(rawHra, hraFloor);
  }

  let taBase = 0;
  let taAmount = 0;
  let taIsFixed = false;
  if (input.taInputMode === 'none') {
    taBase = 0;
    taAmount = 0;
    taIsFixed = true;
  } else if (input.taInputMode === 'fixed') {
    taBase = Math.max(0, Math.round(input.customTaAmount ?? 0));
    taAmount = taBase;
    taIsFixed = true;
  } else {
    const taInfo = getBaseTaAmount(
      numericLevel,
      basicPay,
      input.higherTptaCity,
      input.doubleTaPwd,
      input.staffCarFixedTa,
      input.taOptedOut
    );
    taBase = taInfo.base;
    taIsFixed = taInfo.isFixed;
    taAmount = taInfo.isFixed
      ? taInfo.base
      : Math.round(taInfo.base + taInfo.base * (daPercent / 100));
  }

  const otherAllowances = resolveOtherAllowances(input);
  const grossMonthly = basicPay + daAmount + hraAmount + taAmount + otherAllowances;
  const grossAnnual = grossMonthly * 12;

  const pensionBase = input.pensionScheme === 'OPS_GPF' ? basicPay : basicPay + daAmount;
  let employeePensionContribution = 0;
  let employerPensionContribution = 0;
  if (input.pensionScheme === 'NPS') {
    employeePensionContribution = Math.round(pensionBase * (CURRENT_RATES.npsEmployeePct / 100));
    employerPensionContribution = Math.round(pensionBase * (CURRENT_RATES.npsEmployerPct / 100));
  } else if (input.pensionScheme === 'UPS') {
    employeePensionContribution = Math.round(pensionBase * (CURRENT_RATES.upsEmployeePct / 100));
    employerPensionContribution = Math.round(pensionBase * (CURRENT_RATES.upsEmployerPct / 100));
  } else {
    employeePensionContribution = Math.round(basicPay * (Math.max(0, input.gpfPercent) / 100));
    employerPensionContribution = 0;
  }
  const salaryAfterPension = grossMonthly - employeePensionContribution;
  const totalPensionDepositMonthly = employeePensionContribution + employerPensionContribution;
  const totalPensionDepositAnnual = totalPensionDepositMonthly * 12;

  const cghs = input.includeCghs ? CURRENT_RATES.cghsByLevel(numericLevel) : 0;
  const cgegis = Math.max(0, Math.round(input.cgegisAmount));
  const profTax = Math.max(0, Math.round(input.profTaxMonthly));
  const otherDeductions = Math.max(0, Math.round(input.otherDeductionsMonthly));

  // For Old Regime, employee 80C/NPS deduction is supplied by user in oldRegimeDeductions
  const tax = calculateIncomeTax2026(grossAnnual, input.taxRegime, input.oldRegimeDeductions);
  const monthlyTaxDeducted = input.includeTaxInInHand ? tax.monthlyTds : 0;

  const totalDeductions =
    employeePensionContribution + cghs + cgegis + profTax + otherDeductions + monthlyTaxDeducted;
  const netInHandMonthly = grossMonthly - totalDeductions;

  return {
    basicPay,
    daPercent,
    daAmount,
    hraPercent,
    hraAmount,
    hraIsFixed,
    taBase,
    taAmount,
    taIsFixed,
    otherAllowances,
    grossMonthly,
    grossAnnual,
    employeePensionContribution,
    employerPensionContribution,
    pensionBase,
    salaryAfterPension,
    totalPensionDepositMonthly,
    totalPensionDepositAnnual,
    cghs,
    cgegis,
    profTax,
    otherDeductions,
    tax,
    monthlyTaxDeducted,
    totalDeductions,
    netInHandMonthly,
    netInHandAnnual: netInHandMonthly * 12,
    totalPackageMonthly: grossMonthly + employerPensionContribution,
  };
}

export function calculate8thCpc(input: SalaryInput, opts: EighthCpcOptions): ComparisonResult {
  const current = calculate7thCpc(input);
  const numericLevel = resolveNumericLevel(input.level);
  const factor = Math.max(1.0, Math.min(5.0, opts.fitmentFactor));

  const rawProjectedBasic = current.basicPay * factor;
  const basicPay = opts.roundBasicTo100 ? roundToNearest100(rawProjectedBasic) : Math.round(rawProjectedBasic);

  const daPercent = Math.max(0, opts.projectedDaPercent);
  const daAmount = Math.round(basicPay * (daPercent / 100));

  let hraPercent = 0;
  let hraAmount = 0;
  let hraIsFixed = false;
  if (input.cityClass === 'quarters') {
    hraPercent = 0;
    hraAmount = 0;
  } else if (opts.hraMode === 'KEEP_CURRENT_AMOUNT') {
    hraAmount = current.hraAmount;
    hraPercent = basicPay > 0 ? Math.round((hraAmount / basicPay) * 1000) / 10 : 0;
    hraIsFixed = true;
  } else if (opts.hraMode === 'CUSTOM') {
    hraPercent = Math.max(0, Math.min(100, opts.customHraPercent ?? input.customHraPercent ?? 24));
    hraAmount = Math.round(basicPay * (hraPercent / 100));
  } else if (input.cityClass === 'custom_amount') {
    hraAmount = current.hraAmount;
    hraPercent = basicPay > 0 ? Math.round((hraAmount / basicPay) * 1000) / 10 : 0;
    hraIsFixed = true;
  } else if (input.cityClass === 'custom_percent') {
    hraPercent = Math.max(0, Math.min(100, input.customHraPercent ?? 0));
    hraAmount = Math.round(basicPay * (hraPercent / 100));
  } else if (opts.hraMode === 'RESET_24_16_8') {
    hraPercent = getHraPercentForDa(input.cityClass, daPercent);
    hraAmount = Math.round(basicPay * (hraPercent / 100));
  } else {
    hraPercent = CURRENT_RATES.hraSlabsCurrent[input.cityClass];
    hraAmount = Math.round(basicPay * (hraPercent / 100));
  }

  let taBase = 0;
  let taAmount = 0;
  let taIsFixed = false;
  if (input.taInputMode === 'none') {
    taBase = 0;
    taAmount = 0;
    taIsFixed = true;
  } else if (input.taInputMode === 'fixed') {
    const fixedTa = Math.max(0, Math.round(input.customTaAmount ?? 0));
    taBase = opts.taMode === 'SCALE_BY_FACTOR' ? Math.round(fixedTa * factor) : fixedTa;
    taAmount = taBase;
    taIsFixed = true;
  } else {
    const currentTaInfo = getBaseTaAmount(
      numericLevel,
      current.basicPay,
      input.higherTptaCity,
      input.doubleTaPwd,
      input.staffCarFixedTa,
      input.taOptedOut
    );
    taBase = currentTaInfo.isFixed
      ? currentTaInfo.base
      : opts.taMode === 'SCALE_BY_FACTOR'
        ? Math.round((currentTaInfo.base * factor) / 10) * 10
        : currentTaInfo.base;
    taIsFixed = currentTaInfo.isFixed;
    taAmount = currentTaInfo.isFixed
      ? taBase
      : Math.round(taBase + taBase * (daPercent / 100));
  }

  const otherAllowances = opts.scaleOtherAllowances
    ? Math.round(current.otherAllowances * factor)
    : current.otherAllowances;
  const grossMonthly = basicPay + daAmount + hraAmount + taAmount + otherAllowances;
  const grossAnnual = grossMonthly * 12;

  const pensionBase = input.pensionScheme === 'OPS_GPF' ? basicPay : basicPay + daAmount;
  let employeePensionContribution = 0;
  let employerPensionContribution = 0;
  if (input.pensionScheme === 'NPS') {
    employeePensionContribution = Math.round(pensionBase * (CURRENT_RATES.npsEmployeePct / 100));
    employerPensionContribution = Math.round(pensionBase * (CURRENT_RATES.npsEmployerPct / 100));
  } else if (input.pensionScheme === 'UPS') {
    employeePensionContribution = Math.round(pensionBase * (CURRENT_RATES.upsEmployeePct / 100));
    employerPensionContribution = Math.round(pensionBase * (CURRENT_RATES.upsEmployerPct / 100));
  } else {
    employeePensionContribution = Math.round(basicPay * (Math.max(0, input.gpfPercent) / 100));
    employerPensionContribution = 0;
  }
  const salaryAfterPension = grossMonthly - employeePensionContribution;
  const totalPensionDepositMonthly = employeePensionContribution + employerPensionContribution;
  const totalPensionDepositAnnual = totalPensionDepositMonthly * 12;

  const cghs = current.cghs;
  const cgegis = current.cgegis;
  const profTax = current.profTax;
  const otherDeductions = current.otherDeductions;

  const tax = calculateIncomeTax2026(grossAnnual, input.taxRegime, input.oldRegimeDeductions);
  const monthlyTaxDeducted = input.includeTaxInInHand ? tax.monthlyTds : 0;

  const totalDeductions =
    employeePensionContribution + cghs + cgegis + profTax + otherDeductions + monthlyTaxDeducted;
  const netInHandMonthly = grossMonthly - totalDeductions;

  const projected: SalaryBreakdown = {
    basicPay,
    daPercent,
    daAmount,
    hraPercent,
    hraAmount,
    hraIsFixed,
    taBase,
    taAmount,
    taIsFixed,
    otherAllowances,
    grossMonthly,
    grossAnnual,
    employeePensionContribution,
    employerPensionContribution,
    pensionBase,
    salaryAfterPension,
    totalPensionDepositMonthly,
    totalPensionDepositAnnual,
    cghs,
    cgegis,
    profTax,
    otherDeductions,
    tax,
    monthlyTaxDeducted,
    totalDeductions,
    netInHandMonthly,
    netInHandAnnual: netInHandMonthly * 12,
    totalPackageMonthly: grossMonthly + employerPensionContribution,
  };

  const basicDiff = projected.basicPay - current.basicPay;
  const grossDiff = projected.grossMonthly - current.grossMonthly;
  const netDiffMonthly = projected.netInHandMonthly - current.netInHandMonthly;

  return {
    current,
    projected,
    fitmentFactor: factor,
    basicDiff,
    basicDiffPct: current.basicPay > 0 ? (basicDiff / current.basicPay) * 100 : 0,
    grossDiff,
    grossDiffPct: current.grossMonthly > 0 ? (grossDiff / current.grossMonthly) * 100 : 0,
    netDiffMonthly,
    netDiffAnnual: netDiffMonthly * 12,
    netDiffPct: current.netInHandMonthly > 0 ? (netDiffMonthly / current.netInHandMonthly) * 100 : 0,
  };
}

export function calculateArrears(
  monthlyGrossDiff: number,
  monthlyPensionDiff: number,
  months: number,
  approxTaxBracketPct = 0
): ArrearsResult {
  const safeMonths = Math.max(0, Math.round(months));
  const safeGross = Math.max(0, monthlyGrossDiff);
  const safePension = Math.max(0, monthlyPensionDiff);

  const grossArrears = Math.round(safeGross * safeMonths);
  const pensionContributionShare = Math.round(safePension * safeMonths);
  const estimatedTaxableExtra = Math.round(grossArrears * (Math.max(0, approxTaxBracketPct) / 100));
  const netLumpSumEstimate = Math.max(0, grossArrears - pensionContributionShare - estimatedTaxableExtra);

  return {
    months: safeMonths,
    grossArrears,
    pensionContributionShare,
    estimatedTaxableExtra,
    netLumpSumEstimate,
  };
}

export function calculatePensionProjection(
  lastBasicPay7th: number,
  fitmentFactor: number,
  currentDrPct = CURRENT_RATES.daPercent,
  projectedDrPct = 0,
  scheme: 'UPS' | 'OPS' | 'NPS' = 'UPS'
): PensionResult {
  const minFloor = CURRENT_RATES.upsMinPension;
  const currentBasicPension = Math.max(minFloor, Math.round(lastBasicPay7th * 0.5));
  const currentDrAmount = Math.round(currentBasicPension * (currentDrPct / 100));
  const currentTotalPension = currentBasicPension + currentDrAmount;

  const revisedBasic = roundToNearest100(lastBasicPay7th * fitmentFactor);
  const projectedBasicPension = Math.max(
    Math.round(minFloor * (scheme === 'UPS' ? 1 : 1)),
    Math.round(revisedBasic * 0.5)
  );
  const projectedDrAmount = Math.round(projectedBasicPension * (projectedDrPct / 100));
  const projectedTotalPension = projectedBasicPension + projectedDrAmount;

  const monthlyIncrease = projectedTotalPension - currentTotalPension;
  const familyPct = scheme === 'UPS' ? 0.6 : 0.6; // UPS guarantees 60% family pension (+DR)

  return {
    scheme,
    currentBasicPension,
    currentDrAmount,
    currentTotalPension,
    projectedBasicPension,
    projectedDrAmount,
    projectedTotalPension,
    monthlyIncrease,
    annualIncrease: monthlyIncrease * 12,
    hikePct: currentTotalPension > 0 ? (monthlyIncrease / currentTotalPension) * 100 : 0,
    familyPensionCurrent: Math.round(currentTotalPension * familyPct),
    familyPensionProjected: Math.round(projectedTotalPension * familyPct),
  };
}

export const DEFAULT_SALARY_INPUT: SalaryInput = {
  level: '7',
  cellIndex: 1,
  daPercent: CURRENT_RATES.daPercent,
  cityClass: 'X',
  customHraPercent: 24,
  customHraAmount: 10000,
  higherTptaCity: true,
  doubleTaPwd: false,
  taOptedOut: false,
  staffCarFixedTa: false,
  pensionScheme: 'NPS',
  gpfPercent: 10,
  includeCghs: true,
  cgegisAmount: 60,
  profTaxMonthly: 0,
  otherAllowancesMonthly: 0,
  customAllowances: [],
  otherDeductionsMonthly: 0,
  taxRegime: 'NEW',
  oldRegimeDeductions: 250000,
  includeTaxInInHand: true,
};

export const DEFAULT_EIGHTH_OPTIONS: EighthCpcOptions = {
  fitmentFactor: 2.28,
  roundBasicTo100: true,
  projectedDaPercent: 0,
  hraMode: 'RESET_24_16_8',
  customHraPercent: 24,
  taMode: 'KEEP_7TH_BASE',
  scaleOtherAllowances: false,
};

// Default UI profile starts clean & transparent:
// Fixed-₹ HRA, TA OFF (₹0 until user adds it), CGHS/CGEGIS OFF until user toggles them ON
export const INITIAL_UI_SALARY_INPUT: SalaryInput = {
  ...DEFAULT_SALARY_INPUT,
  cityClass: 'custom_amount',
  customHraAmount: 4000,
  taInputMode: 'none',
  customTaAmount: 0,
  higherTptaCity: false,
  taOptedOut: true,
  includeCghs: false,
  cgegisAmount: 0,
  customAllowances: [],
};

export const INITIAL_UI_EIGHTH_OPTIONS: EighthCpcOptions = {
  ...DEFAULT_EIGHTH_OPTIONS,
  hraMode: 'KEEP_CURRENT_AMOUNT',
  scaleOtherAllowances: false,
};
