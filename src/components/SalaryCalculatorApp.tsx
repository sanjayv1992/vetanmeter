import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy as CopyIcon,
  Info,
  Printer,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { PAY_MATRIX_LEVELS, getLevelSpec } from '../data/payMatrix';
import { CURRENT_RATES, FITMENT_PRESETS, HIGHER_TPTA_CITIES } from '../data/rates';
import {
  INITIAL_UI_EIGHTH_OPTIONS,
  INITIAL_UI_SALARY_INPUT,
  calculate8thCpc,
  formatINR,
  formatPct,
  type CityClass,
  type CustomAllowanceItem,
  type EighthCpcOptions,
  type HraProjectionMode,
  type PensionScheme,
  type SalaryInput,
  type TaProjectionMode,
  type TaxRegime,
} from '../lib/calculator';
import { COPY } from '../lib/i18n';
import { useLang } from '../lib/useLang';

interface Props {
  initialMode?: 'both' | '7th' | '8th';
}

const STORAGE_KEY = 'vm-salary-state-v2';

const QUICK_ALLOWANCES = [
  { nameEn: 'Medical Allowance', nameHi: 'चिकित्सा भत्ता (Medical)', defaultAmt: 1000 },
  { nameEn: 'Dress / Uniform Allowance', nameHi: 'वर्दी / ड्रेस भत्ता', defaultAmt: 500 },
  { nameEn: 'Washing Allowance', nameHi: 'धुलाई भत्ता (Washing)', defaultAmt: 300 },
  { nameEn: 'Risk / Hardship Allowance', nameHi: 'रिस्क / हार्डशिप भत्ता', defaultAmt: 2000 },
  { nameEn: 'Hill / Remote Allowance', nameHi: 'पहाड़ी / दुर्गम भत्ता', defaultAmt: 1500 },
  { nameEn: 'Special / Duty Allowance', nameHi: 'स्पेशल / ड्यूटी भत्ता', defaultAmt: 1200 },
];

export default function SalaryCalculatorApp({ initialMode = 'both' }: Props) {
  const lang = useLang();
  const t = COPY[lang];

  const [input, setInput] = useState<SalaryInput>(INITIAL_UI_SALARY_INPUT);
  const [opts, setOpts] = useState<EighthCpcOptions>(INITIAL_UI_EIGHTH_OPTIONS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [daMode, setDaMode] = useState<'reset' | 'custom'>('reset');
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const sliderRef = useRef<HTMLInputElement | null>(null);

  // Hydrate saved profile from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.input) {
          setInput({
            ...INITIAL_UI_SALARY_INPUT,
            ...parsed.input,
            customAllowances: Array.isArray(parsed.input.customAllowances)
              ? parsed.input.customAllowances
              : [],
          });
        }
        if (parsed?.opts) {
          setOpts({ ...INITIAL_UI_EIGHTH_OPTIONS, ...parsed.opts });
          if (parsed.opts.projectedDaPercent > 0) setDaMode('custom');
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist profile cleanly
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ input, opts }));
    } catch {
      // ignore storage quota errors
    }
  }, [input, opts, hydrated]);

  // Sync range slider CSS custom properties (Modern Web Guidance fallback)
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.style.setProperty('--attr-min', el.min || '1.5');
    el.style.setProperty('--attr-max', el.max || '4.0');
    el.style.setProperty('--control-value', String(opts.fitmentFactor));
  }, [opts.fitmentFactor]);

  const levelSpec = useMemo(() => getLevelSpec(input.level), [input.level]);
  const result = useMemo(() => calculate8thCpc(input, opts), [input, opts]);

  const customAllowances = input.customAllowances ?? [];

  const presetBars = useMemo(() => {
    const factors = [1.83, 1.92, 2.08, 2.28, 2.57, 2.86, 3.00, 3.83];
    const items = factors.map((f) => {
      const r = calculate8thCpc(input, { ...opts, fitmentFactor: f });
      return {
        factor: f,
        net: r.projected.netInHandMonthly,
        pct: r.netDiffPct,
        isActive: Math.abs(opts.fitmentFactor - f) < 0.005,
      };
    });
    const maxNet = Math.max(...items.map((x) => x.net), result.current.netInHandMonthly, 1);
    return { items, maxNet };
  }, [input, opts, result.current.netInHandMonthly]);

  const updateInput = <K extends keyof SalaryInput>(key: K, value: SalaryInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const addAllowance = (name = '', amount = 0) => {
    const item: CustomAllowanceItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      amount,
    };
    setInput((prev) => ({
      ...prev,
      customAllowances: [...(prev.customAllowances ?? []), item],
    }));
  };

  const updateAllowance = (id: string, patch: Partial<CustomAllowanceItem>) => {
    setInput((prev) => ({
      ...prev,
      customAllowances: (prev.customAllowances ?? []).map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    }));
  };

  const removeAllowance = (id: string) => {
    setInput((prev) => ({
      ...prev,
      customAllowances: (prev.customAllowances ?? []).filter((a) => a.id !== id),
    }));
  };

  const handleHraModeSwitch = (mode: 'fixed' | 'slab' | 'custom_pct') => {
    if (mode === 'fixed') {
      updateInput('cityClass', 'custom_amount');
      setOpts((prev) => ({ ...prev, hraMode: 'KEEP_CURRENT_AMOUNT' }));
    } else if (mode === 'slab') {
      updateInput('cityClass', 'X');
      setOpts((prev) => ({ ...prev, hraMode: 'RESET_24_16_8' }));
    } else {
      updateInput('cityClass', 'custom_percent');
      setOpts((prev) => ({ ...prev, hraMode: 'CUSTOM', customHraPercent: input.customHraPercent ?? 24 }));
    }
  };

  const handleLevelChange = (newLevel: string) => {
    if (newLevel === 'custom') {
      setInput((prev) => ({
        ...prev,
        level: 'custom',
        customBasicPay: prev.customBasicPay ?? result.current.basicPay,
      }));
      return;
    }
    const spec = getLevelSpec(newLevel);
    setInput((prev) => ({
      ...prev,
      level: newLevel,
      cellIndex: Math.min(prev.cellIndex, spec.cells.length),
      cgegisAmount: CURRENT_RATES.cgegisDefaultByLevel(spec.numericLevel),
      staffCarFixedTa: spec.numericLevel >= 14 ? prev.staffCarFixedTa : false,
    }));
  };

  const handleReset = () => {
    setInput(INITIAL_UI_SALARY_INPUT);
    setOpts(INITIAL_UI_EIGHTH_OPTIONS);
    setDaMode('reset');
  };

  const buildShareText = () => {
    const lvlLabel = input.level === 'custom' ? `Basic ₹${result.current.basicPay}` : `Level ${input.level}`;
    const cityLabel =
      input.cityClass === 'custom_percent'
        ? `HRA ${result.current.hraPercent}%`
        : input.cityClass === 'custom_amount'
          ? `HRA ${formatINR(result.current.hraAmount)}`
          : input.cityClass === 'quarters'
            ? 'Quarters'
            : input.cityClass;
    const schemeLabel = input.pensionScheme === 'OPS_GPF' ? 'GPF' : input.pensionScheme;
    if (lang === 'hi') {
      const npsLine =
        input.pensionScheme === 'OPS_GPF'
          ? `• GPF कटौती (Basic का ${input.gpfPercent}%): ${formatINR(result.current.employeePensionContribution)}/माह (HRA/भत्तों से नहीं)\n`
          : `• ${schemeLabel} कटौती (Basic+DA का 10%): ${formatINR(result.current.employeePensionContribution)}/माह | कुल जमा (सरकार सहित): ${formatINR(result.current.totalPensionDepositMonthly)}/माह\n`;
      return (
        `VetanMeter — 8th CPC सैलरी अनुमान (${opts.fitmentFactor.toFixed(2)}x फिटमेंट)\n` +
        `पद/लेवल: ${lvlLabel} | ${cityLabel}\n` +
        `• अभी (7th CPC, ${input.daPercent}% DA): ${formatINR(result.current.netInHandMonthly)}/माह इन-हैंड\n` +
        npsLine +
        `• 8th CPC अनुमान (${opts.projectedDaPercent}% DA): ${formatINR(result.projected.netInHandMonthly)}/माह इन-हैंड\n` +
        `• अनुमानित बढ़ोतरी: ${formatINR(result.netDiffMonthly, true)}/माह (${formatPct(result.netDiffPct, true)})\n` +
        `नोट: यह केवल अनुमानित गणना है। अपनी सैलरी चेक करें: https://sanjayv1992.github.io/vetanmeter/`
      );
    }
    const npsLineEn =
      input.pensionScheme === 'OPS_GPF'
        ? `• GPF Cut (${input.gpfPercent}% of Basic): ${formatINR(result.current.employeePensionContribution)}/mo (not on HRA/allowances)\n`
        : `• ${schemeLabel} Cut (10% Basic+DA): ${formatINR(result.current.employeePensionContribution)}/mo | Total Deposit: ${formatINR(result.current.totalPensionDepositMonthly)}/mo\n`;
    return (
      `VetanMeter — 8th CPC Salary Estimate (${opts.fitmentFactor.toFixed(2)}x Fitment)\n` +
      `Profile: ${lvlLabel} | ${cityLabel} | ${input.pensionScheme}\n` +
      `• Current (7th CPC, ${input.daPercent}% DA): ${formatINR(result.current.netInHandMonthly)}/mo in-hand\n` +
      npsLineEn +
      `• 8th CPC Est. (${opts.projectedDaPercent}% DA): ${formatINR(result.projected.netInHandMonthly)}/mo in-hand\n` +
      `• Estimated Hike: ${formatINR(result.netDiffMonthly, true)}/mo (${formatPct(result.netDiffPct, true)})\n` +
      `Note: Unofficial estimate. Check yours at: https://sanjayv1992.github.io/vetanmeter/`
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  const show8thControls = initialMode !== '7th';

  const hraRowLabel =
    result.current.hraIsFixed && result.projected.hraIsFixed
      ? `${t.rowHra} (${lang === 'hi' ? 'सीधी राशि' : 'Fixed ₹'})`
      : result.current.hraIsFixed
        ? `${t.rowHra} (${lang === 'hi' ? 'सीधी राशि' : 'Fixed ₹'} → ${result.projected.hraPercent}%)`
        : result.projected.hraIsFixed
          ? `${t.rowHra} (${result.current.hraPercent}% → ${lang === 'hi' ? 'सीधी राशि' : 'Fixed ₹'})`
          : `${t.rowHra} (${result.current.hraPercent}% → ${result.projected.hraPercent}%)`;

  const namedAllowanceRows = customAllowances
    .filter((a) => (a.amount || 0) > 0)
    .map((a) => {
      const cAmt = Math.max(0, Math.round(a.amount || 0));
      const pAmt = opts.scaleOtherAllowances ? Math.round(cAmt * opts.fitmentFactor) : cAmt;
      return {
        label: a.name.trim() || t.rowOtherAllow,
        c: cAmt,
        p: pAmt,
      };
    });

  const flatOtherAmt = Math.max(0, Math.round(input.otherAllowancesMonthly || 0));
  if (flatOtherAmt > 0) {
    namedAllowanceRows.push({
      label: t.rowOtherAllow,
      c: flatOtherAmt,
      p: opts.scaleOtherAllowances ? Math.round(flatOtherAmt * opts.fitmentFactor) : flatOtherAmt,
    });
  }

  const pensionSchemeShort = input.pensionScheme === 'OPS_GPF' ? 'GPF' : input.pensionScheme;
  const pensionDedLabel =
    input.pensionScheme === 'OPS_GPF'
      ? lang === 'hi'
        ? `GPF कटौती (केवल Basic का ${input.gpfPercent}%)`
        : `GPF Deduction (${input.gpfPercent}% of Basic only)`
      : lang === 'hi'
        ? `कर्मचारी ${pensionSchemeShort} कटौती (Basic+DA का 10%)`
        : `Employee ${pensionSchemeShort} (10% of Basic+DA only)`;
  const employerPctLabel = input.pensionScheme === 'UPS' ? '18.5%' : input.pensionScheme === 'NPS' ? '14%' : '0%';
  const totalPctLabel = input.pensionScheme === 'UPS' ? '28.5%' : input.pensionScheme === 'NPS' ? '24%' : `${input.gpfPercent}%`;

  const comparisonRows: Array<{
    label: string;
    c: number;
    p: number;
    isDed?: boolean;
    kind?: 'section' | 'total' | 'after-nps';
  }> = [
    { label: t.rowBasic, c: result.current.basicPay, p: result.projected.basicPay },
    { label: `${t.rowDa} (${result.current.daPercent}% → ${result.projected.daPercent}%)`, c: result.current.daAmount, p: result.projected.daAmount },
    { label: hraRowLabel, c: result.current.hraAmount, p: result.projected.hraAmount },
    { label: t.rowTa, c: result.current.taAmount, p: result.projected.taAmount },
    ...namedAllowanceRows,
    { label: t.rowGross, c: result.current.grossMonthly, p: result.projected.grossMonthly, kind: 'section' as const },
    { label: pensionDedLabel, c: -result.current.employeePensionContribution, p: -result.projected.employeePensionContribution, isDed: true },
    { label: t.rowAfterPension, c: result.current.salaryAfterPension, p: result.projected.salaryAfterPension, kind: 'after-nps' as const },
    ...(input.includeCghs ? [{ label: t.rowCghs, c: -result.current.cghs, p: -result.projected.cghs, isDed: true }] : []),
    ...(result.current.cgegis > 0 ? [{ label: t.rowCgegis, c: -result.current.cgegis, p: -result.projected.cgegis, isDed: true }] : []),
    ...(result.current.profTax > 0 ? [{ label: t.rowProfTax, c: -result.current.profTax, p: -result.projected.profTax, isDed: true }] : []),
    ...(result.current.otherDeductions > 0 ? [{ label: t.rowOtherDed, c: -result.current.otherDeductions, p: -result.projected.otherDeductions, isDed: true }] : []),
    ...(input.includeTaxInInHand ? [{ label: `${t.rowTax} (${input.taxRegime})`, c: -result.current.monthlyTaxDeducted, p: -result.projected.monthlyTaxDeducted, isDed: true }] : []),
    { label: t.rowTotalDed, c: -result.current.totalDeductions, p: -result.projected.totalDeductions, isDed: true, kind: 'section' as const },
    { label: t.rowNet, c: result.current.netInHandMonthly, p: result.projected.netInHandMonthly, kind: 'total' as const },
  ];

  const showBonusRow = input.pensionScheme !== 'OPS_GPF';

  return (
    <div>
      {show8thControls && (
        <div className="notice-bar no-print" role="note">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{t.badgeUnofficial}</span>
        </div>
      )}

      <div className="calc-layout">
        {/* LEFT COLUMN: Current 7th CPC Inputs */}
        <section className="card calc-inputs-sticky" aria-labelledby="calc-inputs-heading">
          <div className="card-header">
            <h2 id="calc-inputs-heading" style={{ fontSize: '1.1rem' }}>{t.inputsHeading}</h2>
            <button type="button" className="icon-btn" onClick={handleReset} title={t.resetDefaults}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>{t.resetDefaults}</span>
            </button>
          </div>

          <div className="field-grid">
            <div className="field">
              <label htmlFor="vm-level">{t.payLevel}</label>
              <select
                id="vm-level"
                value={input.level}
                onChange={(e) => handleLevelChange(e.target.value)}
              >
                {PAY_MATRIX_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label} ({lvl.oldBandAndGp}) — {lang === 'hi' ? lvl.samplePostsHi : lvl.samplePostsEn}
                  </option>
                ))}
                <option value="custom">
                  {lang === 'hi' ? 'कस्टम मूल वेतन (राज्य / PSU)' : 'Custom Basic Pay (State / PSU)'}
                </option>
              </select>
            </div>

            {input.level === 'custom' ? (
              <div className="field">
                <label htmlFor="vm-custom-basic">{t.customBasicLabel}</label>
                <input
                  id="vm-custom-basic"
                  type="number"
                  min={10000}
                  max={500000}
                  step={100}
                  value={input.customBasicPay ?? result.current.basicPay}
                  onChange={(e) => updateInput('customBasicPay', Number(e.target.value) || 0)}
                />
              </div>
            ) : (
              <div className="field">
                <label htmlFor="vm-cell">{t.basicCell}</label>
                <select
                  id="vm-cell"
                  value={Math.min(input.cellIndex, levelSpec.cells.length)}
                  onChange={(e) => updateInput('cellIndex', Number(e.target.value))}
                >
                  {levelSpec.cells.map((val, i) => (
                    <option key={i} value={i + 1}>
                      Cell {i + 1} — {formatINR(val)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="vm-da">{t.daCurrent}</label>
              <input
                id="vm-da"
                type="number"
                min={0}
                max={200}
                step={1}
                value={input.daPercent}
                onChange={(e) => updateInput('daPercent', Math.max(0, Number(e.target.value) || 0))}
              />
            </div>

            {/* Dedicated HRA Box: Fixed ₹ by default (NOT percentage!) */}
            <div className="hra-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className="field-label">{t.rowHra}</span>
                <div className="segmented" role="group" aria-label="HRA input mode" style={{ minInlineSize: '210px' }}>
                  <button
                    type="button"
                    aria-pressed={input.cityClass === 'custom_amount'}
                    onClick={() => handleHraModeSwitch('fixed')}
                  >
                    {t.hraModeFixed}
                  </button>
                  <button
                    type="button"
                    aria-pressed={
                      input.cityClass === 'X' ||
                      input.cityClass === 'Y' ||
                      input.cityClass === 'Z' ||
                      input.cityClass === 'quarters'
                    }
                    onClick={() => handleHraModeSwitch('slab')}
                  >
                    {t.hraModeSlab}
                  </button>
                  <button
                    type="button"
                    aria-pressed={input.cityClass === 'custom_percent'}
                    onClick={() => handleHraModeSwitch('custom_pct')}
                  >
                    {t.hraModeCustomPct}
                  </button>
                </div>
              </div>

              {input.cityClass === 'custom_amount' && (
                <div className="field">
                  <label htmlFor="vm-custom-hra-amt" className="sr-only">{t.customHraAmtLabel}</label>
                  <input
                    id="vm-custom-hra-amt"
                    type="number"
                    min={0}
                    max={200000}
                    step={100}
                    placeholder="e.g. 3000, 4000"
                    value={input.customHraAmount ?? 0}
                    onChange={(e) =>
                      updateInput('customHraAmount', Math.max(0, Number(e.target.value) || 0))
                    }
                  />
                  <div className="preset-chips" style={{ marginBlock: '0.15rem 0' }}>
                    {[0, 2000, 3000, 4000, 5000, 6000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className="chip tabular"
                        aria-pressed={(input.customHraAmount ?? 0) === amt}
                        onClick={() => updateInput('customHraAmount', amt)}
                      >
                        {amt === 0 ? '₹0' : formatINR(amt)}
                      </button>
                    ))}
                  </div>
                  <p className="field-hint">{t.hraFixedHint}</p>
                </div>
              )}

              {input.cityClass === 'custom_percent' && (
                <div className="field">
                  <label htmlFor="vm-custom-hra-pct">{t.customHraPctLabel}</label>
                  <input
                    id="vm-custom-hra-pct"
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={input.customHraPercent ?? 0}
                    onChange={(e) =>
                      updateInput('customHraPercent', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                  />
                  <p className="field-hint tabular">
                    HRA = {formatINR(result.current.hraAmount)} / {lang === 'hi' ? 'माह' : 'month'} ({result.current.hraPercent}%)
                  </p>
                </div>
              )}

              {(input.cityClass === 'X' ||
                input.cityClass === 'Y' ||
                input.cityClass === 'Z' ||
                input.cityClass === 'quarters') && (
                <div className="field">
                  <label htmlFor="vm-city" className="sr-only">{t.cityClass}</label>
                  <select
                    id="vm-city"
                    value={input.cityClass}
                    onChange={(e) => updateInput('cityClass', e.target.value as CityClass)}
                  >
                    <option value="X">{t.cityX}</option>
                    <option value="Y">{t.cityY}</option>
                    <option value="Z">{t.cityZ}</option>
                    <option value="quarters">{t.cityQuarters}</option>
                  </select>
                  <p className="field-hint tabular">
                    HRA = {formatINR(result.current.hraAmount)} / {lang === 'hi' ? 'माह' : 'month'}
                  </p>
                </div>
              )}
            </div>

            {/* Dynamic Multi-Row Other Allowances Builder */}
            <div className="allowance-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className="field-label">{t.otherAllowances}</span>
                <button
                  type="button"
                  className="chip"
                  onClick={() => addAllowance('', 0)}
                >
                  {t.addAllowance}
                </button>
              </div>

              <div className="preset-chips" style={{ marginBlock: 0 }}>
                {QUICK_ALLOWANCES.map((q) => (
                  <button
                    key={q.nameEn}
                    type="button"
                    className="chip"
                    onClick={() => addAllowance(lang === 'hi' ? q.nameHi : q.nameEn, q.defaultAmt)}
                  >
                    + {(lang === 'hi' ? q.nameHi : q.nameEn).split(' ')[0]}
                  </button>
                ))}
              </div>

              {customAllowances.length > 0 && (
                <div className="allowance-list">
                  {customAllowances.map((item) => (
                    <div key={item.id} className="allowance-row">
                      <input
                        type="text"
                        aria-label="Allowance name"
                        placeholder={t.allowanceNamePlaceholder}
                        value={item.name}
                        onChange={(e) => updateAllowance(item.id, { name: e.target.value })}
                      />
                      <input
                        type="number"
                        aria-label={`${item.name || 'Allowance'} amount in rupees`}
                        min={0}
                        step={50}
                        placeholder="₹"
                        value={item.amount}
                        onChange={(e) =>
                          updateAllowance(item.id, { amount: Math.max(0, Number(e.target.value) || 0) })
                        }
                      />
                      <button
                        type="button"
                        className="allowance-remove"
                        aria-label={t.removeAllowance}
                        title={t.removeAllowance}
                        onClick={() => removeAllowance(item.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {result.current.otherAllowances > 0 && (
                <>
                  <div className="allowance-total tabular">
                    <span>{t.totalOtherAllowances}</span>
                    <span>{formatINR(result.current.otherAllowances)} / {lang === 'hi' ? 'माह' : 'mo'}</span>
                  </div>
                  {show8thControls && (
                    <label className="check-row" style={{ marginBlockStart: '0.1rem' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(opts.scaleOtherAllowances)}
                        onChange={(e) =>
                          setOpts((prev) => ({ ...prev, scaleOtherAllowances: e.target.checked }))
                        }
                      />
                      <span>{t.scaleOtherAllowances}</span>
                    </label>
                  )}
                </>
              )}

              {customAllowances.length === 0 && (
                <p className="field-hint">{t.otherAllowancesHint}</p>
              )}
            </div>

            <label className="check-row">
              <input
                type="checkbox"
                checked={input.higherTptaCity}
                onChange={(e) => updateInput('higherTptaCity', e.target.checked)}
              />
              <span>{t.higherTpta}</span>
            </label>
            <p className="field-hint" style={{ marginBlockStart: '-0.55rem' }}>
              {HIGHER_TPTA_CITIES.slice(0, 6).join(', ')}, +{HIGHER_TPTA_CITIES.length - 6} more
            </p>

            <div className="field">
              <span className="field-label">{t.pensionScheme}</span>
              <div className="segmented" role="group" aria-label={t.pensionScheme}>
                {(['NPS', 'UPS', 'OPS_GPF'] as PensionScheme[]).map((scheme) => (
                  <button
                    key={scheme}
                    type="button"
                    aria-pressed={input.pensionScheme === scheme}
                    onClick={() => updateInput('pensionScheme', scheme)}
                  >
                    {scheme === 'OPS_GPF' ? 'OPS / GPF' : scheme}
                  </button>
                ))}
              </div>
              <div className="pension-inline-hint tabular">
                {input.pensionScheme === 'OPS_GPF' ? (
                  <span>
                    {lang === 'hi'
                      ? `GPF कटौती: Basic Pay (${formatINR(result.current.pensionBase)}) का ${input.gpfPercent}% = `
                      : `GPF Cut: ${input.gpfPercent}% of Basic Pay (${formatINR(result.current.pensionBase)}) = `}
                    <strong>{formatINR(result.current.employeePensionContribution)}/{lang === 'hi' ? 'माह' : 'mo'}</strong>
                  </span>
                ) : (
                  <span>
                    {lang === 'hi'
                      ? `${pensionSchemeShort} कटौती: Basic+DA (${formatINR(result.current.pensionBase)}) का 10% = `
                      : `${pensionSchemeShort} Cut: 10% of Basic+DA (${formatINR(result.current.pensionBase)}) = `}
                    <strong>{formatINR(result.current.employeePensionContribution)}/{lang === 'hi' ? 'माह' : 'mo'}</strong>
                    {' · '}
                    {lang === 'hi' ? 'सरकार ' : 'Govt '}
                    <strong>{employerPctLabel} ({formatINR(result.current.employerPensionContribution)})</strong>
                  </span>
                )}
                <span style={{ color: 'var(--positive)', fontWeight: 600 }}>
                  ✓ {t.npsExcludedHint}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="advanced-toggle"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((v) => !v)}
            >
              <span>{t.advancedOptions}</span>
              {showAdvanced ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
            </button>

            {showAdvanced && (
              <div className="advanced-panel">
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={input.doubleTaPwd}
                    onChange={(e) => updateInput('doubleTaPwd', e.target.checked)}
                  />
                  <span>{t.doubleTaPwd}</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={Boolean(input.taOptedOut)}
                    onChange={(e) => updateInput('taOptedOut', e.target.checked)}
                  />
                  <span>{t.taOptedOut}</span>
                </label>

                {levelSpec.numericLevel >= 14 && (
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={Boolean(input.staffCarFixedTa)}
                      onChange={(e) => updateInput('staffCarFixedTa', e.target.checked)}
                    />
                    <span>{t.staffCarFixed}</span>
                  </label>
                )}

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={input.includeCghs}
                    onChange={(e) => updateInput('includeCghs', e.target.checked)}
                  />
                  <span>{t.includeCghs}</span>
                </label>

                {input.pensionScheme === 'OPS_GPF' && (
                  <div className="field">
                    <label htmlFor="vm-gpf">{t.gpfPercent}</label>
                    <input
                      id="vm-gpf"
                      type="number"
                      min={6}
                      max={100}
                      value={input.gpfPercent}
                      onChange={(e) => updateInput('gpfPercent', Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                )}

                <div className="field-row-2">
                  <div className="field">
                    <label htmlFor="vm-cgegis">{t.cgegisLabel}</label>
                    <input
                      id="vm-cgegis"
                      type="number"
                      min={0}
                      max={5000}
                      value={input.cgegisAmount}
                      onChange={(e) => updateInput('cgegisAmount', Number(e.target.value) || 0)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="vm-pt">{t.profTaxLabel}</label>
                    <input
                      id="vm-pt"
                      type="number"
                      min={0}
                      max={500}
                      value={input.profTaxMonthly}
                      onChange={(e) => updateInput('profTaxMonthly', Number(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="vm-other-ded">{t.otherDeductions}</label>
                  <input
                    id="vm-other-ded"
                    type="number"
                    min={0}
                    value={input.otherDeductionsMonthly}
                    onChange={(e) => updateInput('otherDeductionsMonthly', Number(e.target.value) || 0)}
                  />
                </div>

                <div className="field">
                  <span className="field-label">{t.taxRegime}</span>
                  <div className="segmented" role="group" aria-label={t.taxRegime}>
                    {(['NEW', 'OLD'] as TaxRegime[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={input.taxRegime === r}
                        onClick={() => updateInput('taxRegime', r)}
                      >
                        {r === 'NEW' ? t.taxNew : t.taxOld}
                      </button>
                    ))}
                  </div>
                </div>

                {input.taxRegime === 'OLD' && (
                  <div className="field">
                    <label htmlFor="vm-old-ded">{t.oldDeductions}</label>
                    <input
                      id="vm-old-ded"
                      type="number"
                      min={0}
                      step={5000}
                      value={input.oldRegimeDeductions}
                      onChange={(e) => updateInput('oldRegimeDeductions', Number(e.target.value) || 0)}
                    />
                  </div>
                )}

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={input.includeTaxInInHand}
                    onChange={(e) => updateInput('includeTaxInInHand', e.target.checked)}
                  />
                  <span>{t.includeTax}</span>
                </label>
              </div>
            )}

            <p className="field-hint">{t.privacyNote}</p>
          </div>
        </section>

        {/* RIGHT COLUMN: Fitment Control + Live Results */}
        <div className="results-stack">
          {show8thControls && (
            <section className="fitment-box" aria-labelledby="fitment-heading">
              <div className="fitment-head">
                <div>
                  <h2 id="fitment-heading" style={{ fontSize: '1.15rem' }}>{t.fitmentTitle}</h2>
                  <p className="field-hint">{t.fitmentSubtitle}</p>
                </div>
                <output htmlFor="vm-fitment-slider" className="fitment-value tabular">
                  {opts.fitmentFactor.toFixed(2)}×
                </output>
              </div>

              <label htmlFor="vm-fitment-slider" className="sr-only">
                {t.fitmentTitle}
              </label>
              <input
                ref={sliderRef}
                id="vm-fitment-slider"
                className="vm-slider"
                type="range"
                min="1.50"
                max="4.00"
                step="0.01"
                value={opts.fitmentFactor}
                aria-valuetext={`${opts.fitmentFactor.toFixed(2)} times fitment factor`}
                onChange={(e) =>
                  setOpts((prev) => ({ ...prev, fitmentFactor: Number(e.target.value) }))
                }
              />

              <div className="preset-chips" role="group" aria-label="Fitment factor presets">
                {FITMENT_PRESETS.map((preset) => (
                  <button
                    key={preset.factor}
                    type="button"
                    className="chip tabular"
                    aria-pressed={Math.abs(opts.fitmentFactor - preset.factor) < 0.005}
                    title={lang === 'hi' ? preset.noteHi : preset.noteEn}
                    onClick={() => setOpts((prev) => ({ ...prev, fitmentFactor: preset.factor }))}
                  >
                    {preset.labelEn}
                  </button>
                ))}
              </div>

              <div className="projection-controls">
                <div className="field">
                  <label htmlFor="vm-da-mode">{t.daResetLabel}</label>
                  <select
                    id="vm-da-mode"
                    value={daMode}
                    onChange={(e) => {
                      const mode = e.target.value as 'reset' | 'custom';
                      setDaMode(mode);
                      setOpts((prev) => ({
                        ...prev,
                        projectedDaPercent: mode === 'reset' ? 0 : input.daPercent,
                      }));
                    }}
                  >
                    <option value="reset">{t.daResetStandard}</option>
                    <option value="custom">{t.daResetSeparate}</option>
                  </select>
                </div>

                {daMode === 'custom' && (
                  <div className="field">
                    <label htmlFor="vm-proj-da">{t.projectedDa}</label>
                    <input
                      id="vm-proj-da"
                      type="number"
                      min={0}
                      max={150}
                      value={opts.projectedDaPercent}
                      onChange={(e) =>
                        setOpts((prev) => ({
                          ...prev,
                          projectedDaPercent: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>
                )}

                <div className="field">
                  <label htmlFor="vm-hra-mode">{t.hraProjection}</label>
                  <select
                    id="vm-hra-mode"
                    value={opts.hraMode}
                    onChange={(e) =>
                      setOpts((prev) => ({ ...prev, hraMode: e.target.value as HraProjectionMode }))
                    }
                  >
                    <option value="RESET_24_16_8">{t.hraReset24168}</option>
                    <option value="KEEP_30_20_10">{t.hraKeep302010}</option>
                    <option value="KEEP_CURRENT_AMOUNT">{t.hraKeepCurrentAmt}</option>
                    <option value="CUSTOM">{t.hraCustom}</option>
                  </select>
                </div>

                {opts.hraMode === 'CUSTOM' && (
                  <div className="field">
                    <label htmlFor="vm-custom-hra">Custom HRA (%)</label>
                    <input
                      id="vm-custom-hra"
                      type="number"
                      min={0}
                      max={60}
                      value={opts.customHraPercent ?? 24}
                      onChange={(e) =>
                        setOpts((prev) => ({
                          ...prev,
                          customHraPercent: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </div>
                )}

                <div className="field">
                  <label htmlFor="vm-ta-mode">{t.taProjection}</label>
                  <select
                    id="vm-ta-mode"
                    value={opts.taMode}
                    onChange={(e) =>
                      setOpts((prev) => ({ ...prev, taMode: e.target.value as TaProjectionMode }))
                    }
                  >
                    <option value="KEEP_7TH_BASE">{t.taKeep7th}</option>
                    <option value="SCALE_BY_FACTOR">{t.taScale}</option>
                  </select>
                </div>

                <label className="check-row" style={{ alignSelf: 'end' }}>
                  <input
                    type="checkbox"
                    checked={opts.roundBasicTo100}
                    onChange={(e) =>
                      setOpts((prev) => ({ ...prev, roundBasicTo100: e.target.checked }))
                    }
                  />
                  <span>{t.round100}</span>
                </label>
              </div>
            </section>
          )}

          {/* KPI Summary Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">{t.kpiCurrent}</span>
              <span className="kpi-figure tabular">{formatINR(result.current.netInHandMonthly)}</span>
              <span className="kpi-sub tabular">
                {formatINR(result.current.netInHandAnnual)} {t.perYear}
              </span>
            </div>

            <div className="kpi-card">
              <span className="kpi-label">{show8thControls ? t.kpiProjected : `${t.rowGross} (7th CPC)`}</span>
              <span className="kpi-figure tabular">
                {formatINR(show8thControls ? result.projected.netInHandMonthly : result.current.grossMonthly)}
              </span>
              <span className="kpi-sub tabular">
                {formatINR(show8thControls ? result.projected.netInHandAnnual : result.current.grossAnnual)} {t.perYear}
              </span>
            </div>

            <div className="kpi-card kpi-highlight">
              <span className="kpi-label">{show8thControls ? t.kpiHike : t.rowEmployerBonus}</span>
              <span className="kpi-figure tabular">
                {show8thControls
                  ? formatINR(result.netDiffMonthly, true)
                  : formatINR(result.current.employerPensionContribution, true)}
              </span>
              <span className="kpi-sub tabular">
                {show8thControls
                  ? `${formatPct(result.netDiffPct, true)} · ${formatINR(result.netDiffAnnual, true)} ${t.perYear}`
                  : `${input.pensionScheme} (${input.pensionScheme === 'UPS' ? '18.5%' : input.pensionScheme === 'NPS' ? '14%' : '0%'})`}
              </span>
            </div>
          </div>

          {/* Dedicated NPS / Pension Deduction & Total Corpus Card */}
          <section className="pension-card" aria-labelledby="pension-card-heading">
            <div className="pension-head">
              <h3 id="pension-card-heading">
                {input.pensionScheme === 'OPS_GPF'
                  ? lang === 'hi'
                    ? 'GPF कटौती और मासिक जमा राशि (7th CPC)'
                    : 'GPF Deduction & Monthly Deposit (7th CPC)'
                  : `${pensionSchemeShort} — ${t.npsCardTitle}`}
              </h3>
              <span className="pension-badge">
                {input.pensionScheme === 'OPS_GPF'
                  ? lang === 'hi'
                    ? 'केवल Basic Pay · भत्तों से नहीं'
                    : 'Only Basic Pay · Not on Allowances'
                  : t.npsRuleBadge}
              </span>
            </div>

            <div className="pension-grid">
              <div className="pension-stat">
                <span className="pension-stat-label">
                  {input.pensionScheme === 'OPS_GPF'
                    ? lang === 'hi'
                      ? 'GPF गणना आधार (Basic)'
                      : 'GPF Base (Basic Pay)'
                    : t.npsBaseLabel}
                </span>
                <span className="pension-stat-value tabular">{formatINR(result.current.pensionBase)}</span>
                <span className="pension-stat-sub tabular">
                  {input.pensionScheme === 'OPS_GPF'
                    ? lang === 'hi' ? 'DA / HRA / भत्ते बाहर' : 'DA / HRA / Allow. excl.'
                    : `${formatINR(result.current.basicPay)} + ${formatINR(result.current.daAmount)}`}
                </span>
              </div>

              <div className="pension-stat is-cut">
                <span className="pension-stat-label">
                  {input.pensionScheme === 'OPS_GPF'
                    ? lang === 'hi'
                      ? `आपकी GPF कटौती (${input.gpfPercent}%)`
                      : `Your GPF Cut (${input.gpfPercent}%)`
                    : t.npsEmpLabel}
                </span>
                <span className="pension-stat-value tabular">
                  −{formatINR(result.current.employeePensionContribution)}
                </span>
                <span className="pension-stat-sub tabular">
                  {t.npsAfterCutLabel}: {formatINR(result.current.salaryAfterPension)}
                </span>
              </div>

              <div className="pension-stat">
                <span className="pension-stat-label">
                  {t.npsGovtLabel} ({employerPctLabel})
                </span>
                <span className="pension-stat-value tabular">
                  +{formatINR(result.current.employerPensionContribution)}
                </span>
                <span className="pension-stat-sub">
                  {input.pensionScheme === 'OPS_GPF'
                    ? lang === 'hi' ? 'OPS में अलग से पेंशन' : 'Assured OPS pension'
                    : lang === 'hi' ? 'सैलरी स्लिप से अलग' : 'Added outside slip'}
                </span>
              </div>

              <div className="pension-stat is-total">
                <span className="pension-stat-label">
                  {t.npsTotalLabel} ({totalPctLabel})
                </span>
                <span className="pension-stat-value tabular">
                  {formatINR(result.current.totalPensionDepositMonthly)}
                </span>
                <span className="pension-stat-sub tabular">
                  {formatINR(result.current.totalPensionDepositAnnual)} {t.perYear}
                </span>
              </div>
            </div>

            {show8thControls && (
              <div className="pension-compare-bar tabular">
                <span>
                  <strong>8th CPC ({opts.fitmentFactor.toFixed(2)}×):</strong>{' '}
                  {lang === 'hi'
                    ? `कटौती −${formatINR(result.projected.employeePensionContribution)} · कटौती के बाद वेतन ${formatINR(result.projected.salaryAfterPension)}`
                    : `Cut −${formatINR(result.projected.employeePensionContribution)} · After Cut ${formatINR(result.projected.salaryAfterPension)}`}
                </span>
                <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                  {lang === 'hi' ? 'कुल मासिक जमा: ' : 'Total Deposit: '}
                  {formatINR(result.projected.totalPensionDepositMonthly)}/{lang === 'hi' ? 'माह' : 'mo'}
                  {input.pensionScheme !== 'OPS_GPF' &&
                    ` (${lang === 'hi' ? 'सरकार ' : 'Govt '}+${formatINR(result.projected.employerPensionContribution)})`}
                </span>
              </div>
            )}

            <p className="field-hint" style={{ margin: 0 }}>
              {input.pensionScheme === 'OPS_GPF'
                ? lang === 'hi'
                  ? 'GPF कटौती केवल Basic Pay पर होती है (DA, HRA, TA व अन्य भत्ते इसमें शामिल नहीं हैं)।'
                  : 'GPF deduction is calculated strictly on Basic Pay only (DA, HRA, TA & Other Allowances excluded).'
                : t.npsFormulaNote}
            </p>
          </section>

          {/* Action Buttons */}
          <div className="action-bar no-print">
            <a
              className="btn btn-whatsapp"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Share2 size={16} aria-hidden="true" />
              <span>{t.shareWhatsApp}</span>
            </a>
            <button type="button" className="btn" onClick={handleCopy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <CopyIcon size={16} aria-hidden="true" />}
              <span>{copied ? t.copied : t.copySummary}</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" />
              <span>{t.printSlip}</span>
            </button>
          </div>

          {/* Key Reality-Check Insight */}
          {show8thControls && (
            <div className="insight-box">
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>{t.insightTitle}:</strong>{' '}
                {lang === 'hi' ? (
                  <span>
                    {opts.fitmentFactor.toFixed(2)}× फिटमेंट फैक्टर से आपका मूल वेतन{' '}
                    <strong>{formatPct(result.basicDiffPct, true)}</strong> बढ़ता है, लेकिन DA ({input.daPercent}% → {opts.projectedDaPercent}%)
                    मर्ज होकर रीसेट होने और इनकम टैक्स बढ़ने से वास्तविक इन-हैंड बढ़ोतरी{' '}
                    <strong>{formatPct(result.netDiffPct, true)} ({formatINR(result.netDiffMonthly, true)}/माह)</strong>{' '}
                    होती है। सकल वेतन (Pre-tax Gross) में <strong>{formatPct(result.grossDiffPct, true)}</strong> की वृद्धि होती है।
                  </span>
                ) : (
                  <span>
                    A {opts.fitmentFactor.toFixed(2)}× fitment factor raises your Basic Pay by{' '}
                    <strong>{formatPct(result.basicDiffPct, true)}</strong>, but because DA resets ({input.daPercent}% → {opts.projectedDaPercent}%)
                    and TDS may rise, real in-hand pay jumps{' '}
                    <strong>{formatPct(result.netDiffPct, true)} ({formatINR(result.netDiffMonthly, true)}/month)</strong>{' '}
                    (Gross pre-tax: <strong>{formatPct(result.grossDiffPct, true)}</strong>).
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Side-by-Side Comparison Table */}
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div tabIndex={0} role="region" aria-labelledby="salary-breakdown-caption" className="table-wrapper" style={{ border: 0 }}>
              <table className="vm-table stack-mobile">
                <caption id="salary-breakdown-caption">{t.breakdownTitle}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.colComponent}</th>
                    <th scope="col">{t.col7th}</th>
                    {show8thControls && <th scope="col">{t.col8th}</th>}
                    {show8thControls && <th scope="col">{t.colChange}</th>}
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => {
                    const diff = row.p - row.c;
                    const diffCls =
                      row.isDed
                        ? diff < 0 ? 'delta-neg' : diff > 0 ? 'delta-pos' : 'delta-zero'
                        : diff > 0 ? 'delta-pos' : diff < 0 ? 'delta-neg' : 'delta-zero';
                    const trClass =
                      row.kind === 'total'
                        ? 'row-total'
                        : row.kind === 'section'
                          ? 'row-section'
                          : row.kind === 'after-nps'
                            ? 'row-after-nps'
                            : undefined;
                    return (
                      <tr key={row.label} className={trClass}>
                        <th scope="row">{row.label}</th>
                        <td data-label={t.col7th}>{formatINR(row.c)}</td>
                        {show8thControls && <td data-label={t.col8th}>{formatINR(row.p)}</td>}
                        {show8thControls && (
                          <td data-label={t.colChange} className={diffCls}>
                            {formatINR(diff, true)}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {showBonusRow && (
                    <>
                      <tr className="row-bonus">
                        <th scope="row">
                          {t.rowEmployerBonus} ({employerPctLabel})
                        </th>
                        <td data-label={t.col7th}>{formatINR(result.current.employerPensionContribution)}</td>
                        {show8thControls && (
                          <td data-label={t.col8th}>{formatINR(result.projected.employerPensionContribution)}</td>
                        )}
                        {show8thControls && (
                          <td data-label={t.colChange} className="delta-pos">
                            {formatINR(
                              result.projected.employerPensionContribution -
                                result.current.employerPensionContribution,
                              true
                            )}
                          </td>
                        )}
                      </tr>
                      <tr className="row-nps-total">
                        <th scope="row">
                          {t.rowTotalPensionDeposit} — {pensionSchemeShort} ({totalPctLabel})
                        </th>
                        <td data-label={t.col7th}>{formatINR(result.current.totalPensionDepositMonthly)}</td>
                        {show8thControls && (
                          <td data-label={t.col8th}>{formatINR(result.projected.totalPensionDepositMonthly)}</td>
                        )}
                        {show8thControls && (
                          <td data-label={t.colChange} className="delta-pos">
                            {formatINR(
                              result.projected.totalPensionDepositMonthly -
                                result.current.totalPensionDepositMonthly,
                              true
                            )}
                          </td>
                        )}
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Sensitivity Bar Chart across Fitment Presets */}
          {show8thControls && (
            <section className="card no-print" aria-labelledby="chart-heading">
              <div className="card-header">
                <h2 id="chart-heading" style={{ fontSize: '1.08rem' }}>{t.chartTitle}</h2>
                <span className="field-hint">
                  {lang === 'hi'
                    ? `वर्तमान: ${formatINR(result.current.netInHandMonthly)}/माह`
                    : `Baseline: ${formatINR(result.current.netInHandMonthly)}/mo`}
                </span>
              </div>
              <div className="bar-chart" role="list">
                {presetBars.items.map((item) => {
                  const widthPct = Math.max(8, (item.net / presetBars.maxNet) * 100);
                  return (
                    <div
                      key={item.factor}
                      role="listitem"
                      className={`bar-row ${item.isActive ? 'is-active' : ''}`}
                      onClick={() => setOpts((prev) => ({ ...prev, fitmentFactor: item.factor }))}
                      style={{ cursor: 'pointer' }}
                      title="Click to apply this fitment factor"
                    >
                      <span className="bar-label tabular">{item.factor.toFixed(2)}×</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${widthPct}%` }} />
                      </div>
                      <span className="bar-value tabular">
                        {formatINR(item.net)}{' '}
                        <span className="field-hint">({formatPct(item.pct, true)})</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Pill */}
      {show8thControls && (
        <div className="mobile-sticky-bar no-print" aria-live="polite">
          <div className="mobile-sticky-metric">
            <span className="field-hint">{t.stickyCurrent}</span>
            <strong>{formatINR(result.current.netInHandMonthly)}</strong>
          </div>
          <div className="mobile-sticky-metric">
            <span className="field-hint">{t.stickyProjected} ({opts.fitmentFactor.toFixed(2)}×)</span>
            <strong>{formatINR(result.projected.netInHandMonthly)}</strong>
          </div>
          <div className="mobile-sticky-metric is-pos">
            <span className="field-hint">Hike</span>
            <strong>{formatINR(result.netDiffMonthly, true)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
