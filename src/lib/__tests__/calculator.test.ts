import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EIGHTH_OPTIONS,
  DEFAULT_SALARY_INPUT,
  calculate7thCpc,
  calculate8thCpc,
  calculateArrears,
  calculateIncomeTax2026,
  calculatePensionProjection,
  formatINR,
} from '../calculator';
import { PAY_MATRIX_LEVELS } from '../../data/payMatrix';

describe('7th CPC Pay Matrix integrity', () => {
  it('contains all 19 civilian levels with verified entry and top pay', () => {
    expect(PAY_MATRIX_LEVELS).toHaveLength(19);
    const l1 = PAY_MATRIX_LEVELS.find((l) => l.id === '1')!;
    const l7 = PAY_MATRIX_LEVELS.find((l) => l.id === '7')!;
    const l13a = PAY_MATRIX_LEVELS.find((l) => l.id === '13A')!;
    const l18 = PAY_MATRIX_LEVELS.find((l) => l.id === '18')!;

    expect(l1.cells[0]).toBe(18000);
    expect(l1.cells.at(-1)).toBe(56900);
    expect(l1.cells).toHaveLength(40);

    expect(l7.cells[0]).toBe(44900);
    expect(l7.cells.at(-1)).toBe(142400);

    expect(l13a.cells[0]).toBe(131100);
    expect(l13a.cells.at(-1)).toBe(216600);
    expect(l13a.cells).toHaveLength(18);

    expect(l18.cells).toEqual([250000]);
  });
});

describe('Golden worked example: Level 7 Cell 1, X city, 63% DA, NPS, 2.28x', () => {
  it('matches exact 7th CPC & 8th CPC monthly breakdown', () => {
    const res = calculate8thCpc(DEFAULT_SALARY_INPUT, DEFAULT_EIGHTH_OPTIONS);

    // 7th CPC
    expect(res.current.basicPay).toBe(44900);
    expect(res.current.daAmount).toBe(28287);
    expect(res.current.hraAmount).toBe(13470);
    expect(res.current.taBase).toBe(3600);
    expect(res.current.taAmount).toBe(5868);
    expect(res.current.grossMonthly).toBe(92525);
    expect(res.current.employeePensionContribution).toBe(7319);
    expect(res.current.employerPensionContribution).toBe(10246);
    expect(res.current.cghs).toBe(650);
    expect(res.current.cgegis).toBe(60);
    expect(res.current.monthlyTaxDeducted).toBe(0);
    expect(res.current.netInHandMonthly).toBe(84496);

    // 8th CPC (2.28x, DA reset 0%, HRA reset 24%, TA base unchanged)
    expect(res.projected.basicPay).toBe(102400);
    expect(res.projected.daAmount).toBe(0);
    expect(res.projected.hraPercent).toBe(24);
    expect(res.projected.hraAmount).toBe(24576);
    expect(res.projected.taAmount).toBe(3600);
    expect(res.projected.grossMonthly).toBe(130576);
    expect(res.projected.employeePensionContribution).toBe(10240);
    expect(res.projected.employerPensionContribution).toBe(14336);
    expect(res.projected.monthlyTaxDeducted).toBe(8995);
    expect(res.projected.netInHandMonthly).toBe(110631);
    expect(res.grossDiff).toBe(38051);
    expect(res.netDiffMonthly).toBe(26135);
    expect(res.netDiffAnnual).toBe(26135 * 12);
  });
});

describe('HRA, TA & UPS edge cases', () => {
  it('enforces minimum HRA floor at Level 1 Cell 1 and 0% for Govt Quarters', () => {
    const l1x = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 1, cityClass: 'X' });
    const l1y = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 1, cityClass: 'Y' });
    const l1z = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 1, cityClass: 'Z' });
    const l1q = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 1, cityClass: 'quarters' });

    expect(l1x.hraAmount).toBe(5400);
    expect(l1y.hraAmount).toBe(3600);
    expect(l1z.hraAmount).toBe(1800);
    expect(l1q.hraAmount).toBe(0);
  });

  it('switches Level 1 TA slab at ₹24,200 threshold and doubles for PwD', () => {
    const lowBasic = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 1, higherTptaCity: true });
    const highBasic = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 11, higherTptaCity: true }); // ₹24,200
    const pwdBasic = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, level: '1', cellIndex: 11, higherTptaCity: true, doubleTaPwd: true });

    expect(lowBasic.taBase).toBe(1350);
    expect(highBasic.basicPay).toBe(24200);
    expect(highBasic.taBase).toBe(3600);
    expect(pwdBasic.taBase).toBe(7200);
  });

  it('calculates UPS employer contribution at 18.5% vs NPS 14%', () => {
    const ups = calculate7thCpc({ ...DEFAULT_SALARY_INPUT, pensionScheme: 'UPS' });
    expect(ups.employeePensionContribution).toBe(7319);
    expect(ups.employerPensionContribution).toBe(Math.round(73187 * 0.185)); // 13540
  });
});

describe('Income Tax TY 2026-27 (New & Old Regime)', () => {
  it('gives zero tax up to ₹12,75,000 gross salary in New Regime', () => {
    expect(calculateIncomeTax2026(1275000, 'NEW').annualTax).toBe(0);
  });

  it('applies marginal relief immediately above ₹12,75,000 gross in New Regime', () => {
    // Taxable = ₹12,10,000 -> excess = ₹10,000; raw slab tax = ₹61,500 -> capped at ₹10,000 + 4% cess = ₹10,400
    const res = calculateIncomeTax2026(1285000, 'NEW');
    expect(res.marginalRelief).toBeGreaterThan(0);
    expect(res.taxAfterRelief).toBe(10000);
    expect(res.annualTax).toBe(10400);
  });

  it('computes high-income New Regime (> ₹24L) accurately', () => {
    // Taxable = 28,00,000: 0 + 20k + 40k + 60k + 80k + 100k + 120k = 4,20,000; +4% cess = 4,36,800
    const res = calculateIncomeTax2026(2875000, 'NEW');
    expect(res.slabTaxBeforeRebate).toBe(420000);
    expect(res.annualTax).toBe(436800);
  });

  it('computes Old Regime rebate up to ₹5L taxable', () => {
    expect(calculateIncomeTax2026(750000, 'OLD', 200000).annualTax).toBe(0);
  });
});

describe('Arrears, Pension & INR formatting', () => {
  it('computes arrears lump sum and net after pension share and tax', () => {
    const res = calculateArrears(30000, 3000, 12, 10);
    expect(res.grossArrears).toBe(360000);
    expect(res.pensionContributionShare).toBe(36000);
    expect(res.estimatedTaxableExtra).toBe(36000);
    expect(res.netLumpSumEstimate).toBe(288000);
  });

  it('projects UPS/OPS pension revision correctly', () => {
    const p = calculatePensionProjection(60000, 2.28, 63, 0, 'UPS');
    expect(p.currentBasicPension).toBe(30000);
    expect(p.currentTotalPension).toBe(48900);
    expect(p.projectedBasicPension).toBe(68400); // roundToNearest100(60000*2.28=136800) / 2
    expect(p.projectedTotalPension).toBe(68400);
    expect(p.monthlyIncrease).toBe(19500);
  });

  it('formats Indian currency strings accurately', () => {
    expect(formatINR(110631)).toBe('₹1,10,631');
    expect(formatINR(26135, true)).toBe('+₹26,135');
    expect(formatINR(-2268, true)).toBe('−₹2,268');
  });
});

describe('Manual HRA & Other Allowances', () => {
  it('supports custom HRA percentage on both 7th and 8th CPC', () => {
    const res = calculate8thCpc(
      { ...DEFAULT_SALARY_INPUT, cityClass: 'custom_percent', customHraPercent: 16 },
      DEFAULT_EIGHTH_OPTIONS
    );
    expect(res.current.hraPercent).toBe(16);
    expect(res.current.hraAmount).toBe(Math.round(44900 * 0.16)); // 7184
    expect(res.projected.hraPercent).toBe(16);
    expect(res.projected.hraAmount).toBe(Math.round(102400 * 0.16)); // 16384
  });

  it('supports fixed custom HRA rupee amount', () => {
    const res = calculate8thCpc(
      { ...DEFAULT_SALARY_INPUT, cityClass: 'custom_amount', customHraAmount: 9500 },
      DEFAULT_EIGHTH_OPTIONS
    );
    expect(res.current.hraAmount).toBe(9500);
    expect(res.projected.hraAmount).toBe(9500);

    const overridden = calculate8thCpc(
      { ...DEFAULT_SALARY_INPUT, cityClass: 'custom_amount', customHraAmount: 9500 },
      { ...DEFAULT_EIGHTH_OPTIONS, hraMode: 'CUSTOM', customHraPercent: 20 }
    );
    expect(overridden.projected.hraAmount).toBe(Math.round(102400 * 0.2)); // 20480
  });

  it('adds Other Allowances to gross and optionally scales in 8th CPC', () => {
    const fixed = calculate8thCpc(
      { ...DEFAULT_SALARY_INPUT, otherAllowancesMonthly: 3500 },
      { ...DEFAULT_EIGHTH_OPTIONS, scaleOtherAllowances: false }
    );
    expect(fixed.current.otherAllowances).toBe(3500);
    expect(fixed.current.grossMonthly).toBe(92525 + 3500);
    expect(fixed.projected.otherAllowances).toBe(3500);

    const scaled = calculate8thCpc(
      { ...DEFAULT_SALARY_INPUT, otherAllowancesMonthly: 3500 },
      { ...DEFAULT_EIGHTH_OPTIONS, scaleOtherAllowances: true }
    );
    expect(scaled.projected.otherAllowances).toBe(Math.round(3500 * 2.28)); // 7980
  });

  it('sums multiple named custom allowances and flags fixed ₹ HRA accurately', () => {
    const res = calculate8thCpc(
      {
        ...DEFAULT_SALARY_INPUT,
        cityClass: 'custom_amount',
        customHraAmount: 3000,
        customAllowances: [
          { id: '1', name: 'Medical Allowance', amount: 1000 },
          { id: '2', name: 'Washing Allowance', amount: 300 },
          { id: '3', name: 'Special Allowance', amount: 1700 },
        ],
      },
      { ...DEFAULT_EIGHTH_OPTIONS, hraMode: 'KEEP_CURRENT_AMOUNT', scaleOtherAllowances: false }
    );
    expect(res.current.hraIsFixed).toBe(true);
    expect(res.projected.hraIsFixed).toBe(true);
    expect(res.current.hraAmount).toBe(3000);
    expect(res.projected.hraAmount).toBe(3000);
    expect(res.current.otherAllowances).toBe(3000);
    expect(res.projected.otherAllowances).toBe(3000);
    expect(res.current.grossMonthly).toBe(44900 + 28287 + 3000 + 5868 + 3000);
  });

  it('calculates NPS/UPS strictly on Basic + DA only, excluding HRA, TA & Other Allowances', () => {
    const baseOnly = calculate7thCpc({
      ...DEFAULT_SALARY_INPUT,
      cityClass: 'custom_amount',
      customHraAmount: 0,
      customAllowances: [],
      otherAllowancesMonthly: 0,
      pensionScheme: 'NPS',
    });
    const withAllowances = calculate7thCpc({
      ...DEFAULT_SALARY_INPUT,
      cityClass: 'custom_amount',
      customHraAmount: 12000,
      customAllowances: [
        { id: 'a1', name: 'Medical', amount: 3000 },
        { id: 'a2', name: 'Risk', amount: 7000 },
      ],
      otherAllowancesMonthly: 5000,
      pensionScheme: 'NPS',
    });

    // Basic (44900) + DA (28287) = 73187 -> Emp 10% = 7319, Govt 14% = 10246, Total = 17565/mo
    expect(baseOnly.pensionBase).toBe(73187);
    expect(withAllowances.pensionBase).toBe(73187);
    expect(withAllowances.employeePensionContribution).toBe(baseOnly.employeePensionContribution);
    expect(withAllowances.employerPensionContribution).toBe(baseOnly.employerPensionContribution);
    expect(withAllowances.totalPensionDepositMonthly).toBe(7319 + 10246);
    expect(withAllowances.totalPensionDepositAnnual).toBe((7319 + 10246) * 12);
    expect(withAllowances.salaryAfterPension).toBe(withAllowances.grossMonthly - 7319);

    const ups = calculate7thCpc({
      ...DEFAULT_SALARY_INPUT,
      cityClass: 'custom_amount',
      customHraAmount: 8000,
      customAllowances: [{ id: 'a1', name: 'Special', amount: 4000 }],
      pensionScheme: 'UPS',
    });
    expect(ups.pensionBase).toBe(73187);
    expect(ups.employeePensionContribution).toBe(7319);
    expect(ups.employerPensionContribution).toBe(13540);
    expect(ups.totalPensionDepositMonthly).toBe(7319 + 13540);
    expect(ups.salaryAfterPension).toBe(ups.grossMonthly - 7319);
  });

  it('keeps TA, CGHS, and CGEGIS at zero by default in UI profile and supports fixed TA mode', async () => {
    const { INITIAL_UI_SALARY_INPUT, INITIAL_UI_EIGHTH_OPTIONS } = await import('../calculator');
    const clean = calculate8thCpc(INITIAL_UI_SALARY_INPUT, {
      ...INITIAL_UI_EIGHTH_OPTIONS,
      fitmentFactor: 1.83,
    });
    expect(clean.current.taAmount).toBe(0);
    expect(clean.projected.taAmount).toBe(0);
    expect(clean.current.cghs).toBe(0);
    expect(clean.current.cgegis).toBe(0);
    expect(clean.current.grossMonthly).toBe(44900 + 28287 + 4000); // 77,187
    expect(clean.current.netInHandMonthly).toBe(77187 - 7319);     // 69,868
    expect(clean.projected.netInHandMonthly).toBe(86200 - 8220);   // 77,980
    expect(clean.netDiffMonthly).toBe(8112);

    const fixedTa = calculate8thCpc(
      { ...INITIAL_UI_SALARY_INPUT, taInputMode: 'fixed', customTaAmount: 2500 },
      INITIAL_UI_EIGHTH_OPTIONS
    );
    expect(fixedTa.current.taAmount).toBe(2500);
    expect(fixedTa.projected.taAmount).toBe(2500);
    expect(fixedTa.current.employeePensionContribution).toBe(7319); // TA excluded from NPS
  });
});
