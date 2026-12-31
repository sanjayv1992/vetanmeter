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
  type TaInputMode,
  type TaProjectionMode,
  type TaxRegime,
} from '../lib/calculator';
import { COPY } from '../lib/i18n';
import { useLang } from '../lib/useLang';

interface Props {
  initialMode?: 'both' | '7th' | '8th';
}

const STORAGE_KEY = 'vm-salary-state-v3';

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

  const handleTaModeSwitch = (mode: TaInputMode) => {
    if (mode === 'none') {
      setInput((prev) => ({
        ...prev,
        taInputMode: 'none',
        taOptedOut: true,
        higherTptaCity: false,
      }));
    } else if (mode === 'fixed') {
      setInput((prev) => ({
        ...prev,
        taInputMode: 'fixed',
        taOptedOut: false,
        customTaAmount: prev.customTaAmount && prev.customTaAmount > 0 ? prev.customTaAmount : 1800,
      }));
    } else {
      setInput((prev) => ({
        ...prev,
        taInputMode: 'tpta',
        taOptedOut: false,
      }));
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
      cgegisAmount: prev.cgegisAmount > 0 ? CURRENT_RATES.cgegisDefaultByLevel(spec.numericLevel) : 0,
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
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${import.meta.env?.BASE_URL ?? '/'}`
        : 'https://vetanmeter.sanjayverma828828.workers.dev/';
    const schemeLabel = input.pensionScheme === 'OPS_GPF' ? 'GPF' : input.pensionScheme;
    if (lang === 'hi') {
      const npsLine =
        input.pensionScheme === 'OPS_GPF'
          ? `• GPF कटौती (Basic का ${input.gpfPercent}%): ${formatINR(result.current.employeePensionContribution)}/माह (HRA/भत्तों से नहीं)\n`
          : `• ${schemeLabel} कटौती (Basic+DA का 10%): ${formatINR(result.current.employeePensionContribution)}/माह | कुल जमा (सरकार सहित): ${formatINR(result.current.totalPensionDepositMonthly)}/माह\n`;
      return (
        `VetanMeter — 8th CPC सैलरी अनुमान (${opts.fitmentFactor.toFixed(2)}x फिटमेंट)\n` +
        `पद/लेवल: ${lvlLabel} | ${cityLabel}\n` +
        `• अभी (7th CPC, ${input.daPercent}% DA): ${formatINR(result.current.netInHandMonthly)}/माह नेट सैलरी\n` +
        npsLine +
        `• 8th CPC अनुमान (${opts.projectedDaPercent}% DA): ${formatINR(result.projected.netInHandMonthly)}/माह नेट सैलरी\n` +
        `• अनुमानित बढ़ोतरी: ${formatINR(result.netDiffMonthly, true)}/माह (${formatPct(result.netDiffPct, true)})\n` +
        `अपनी सैलरी चेक करें: ${shareUrl}`
      );
    }
    const npsLineEn =
      input.pensionScheme === 'OPS_GPF'
        ? `• GPF Cut (${input.gpfPercent}% of Basic): ${formatINR(result.current.employeePensionContribution)}/mo (not on HRA/allowances)\n`
        : `• ${schemeLabel} Cut (10% Basic+DA): ${formatINR(result.current.employeePensionContribution)}/mo | Total Deposit: ${formatINR(result.current.totalPensionDepositMonthly)}/mo\n`;
    return (
      `VetanMeter — 8th CPC Salary Estimate (${opts.fitmentFactor.toFixed(2)}x Fitment)\n` +
      `Profile: ${lvlLabel} | ${cityLabel} | ${input.pensionScheme}\n` +
      `• Current (7th CPC, ${input.daPercent}% DA): ${formatINR(result.current.netInHandMonthly)}/mo net in-hand\n` +
      npsLineEn +
      `• 8th CPC Est. (${opts.projectedDaPercent}% DA): ${formatINR(result.projected.netInHandMonthly)}/mo net in-hand\n` +
      `• Estimated Hike: ${formatINR(result.netDiffMonthly, true)}/mo (${formatPct(result.netDiffPct, true)})\n` +
      `Check yours at: ${shareUrl}`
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
  const activeTaMode: TaInputMode = input.taInputMode ?? (input.taOptedOut ? 'none' : 'tpta');
  const defaultCgegis = CURRENT_RATES.cgegisDefaultByLevel(levelSpec.numericLevel);
  const defaultCghs = CURRENT_RATES.cghsByLevel(levelSpec.numericLevel);

  const hraRowLabel =
    result.current.hraIsFixed && result.projected.hraIsFixed
      ? lang === 'hi' ? 'HRA (सीधी राशि)' : 'HRA (Fixed ₹)'
      : result.current.hraIsFixed
        ? `HRA (${lang === 'hi' ? 'सीधी' : 'Fixed'} → ${result.projected.hraPercent}%)`
        : result.projected.hraIsFixed
          ? `HRA (${result.current.hraPercent}% → ${lang === 'hi' ? 'सीधी' : 'Fixed'})`
          : `HRA (${result.current.hraPercent}% → ${result.projected.hraPercent}%)`;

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
        ? `GPF (Basic ${input.gpfPercent}%)`
        : `GPF (${input.gpfPercent}% Basic)`
      : lang === 'hi'
        ? `${pensionSchemeShort} (Basic+DA 10%)`
        : `${pensionSchemeShort} (10% Basic+DA)`;
  const employerPctLabel = input.pensionScheme === 'UPS' ? '18.5%' : input.pensionScheme === 'NPS' ? '14%' : '0%';
  const totalPctLabel = input.pensionScheme === 'UPS' ? '28.5%' : input.pensionScheme === 'NPS' ? '24%' : `${input.gpfPercent}%`;

  const showTaRow = result.current.taAmount > 0 || result.projected.taAmount > 0;
  const showTaxRow =
    input.includeTaxInInHand &&
    (result.current.monthlyTaxDeducted > 0 || result.projected.monthlyTaxDeducted > 0);
  const hasOtherDedBeyondPension =
    result.current.cghs > 0 ||
    result.current.cgegis > 0 ||
    result.current.profTax > 0 ||
    result.current.otherDeductions > 0 ||
    showTaxRow;

  type SlipRow = {
    label: string;
    c: number;
    p: number;
    isDed?: boolean;
    kind?: 'section' | 'total' | 'after-nps';
  };

  const earningsRows: SlipRow[] = [
    { label: lang === 'hi' ? 'मूल वेतन (Basic)' : 'Basic Pay', c: result.current.basicPay, p: result.projected.basicPay },
    {
      label: lang === 'hi'
        ? `DA (${result.current.daPercent}%→${result.projected.daPercent}%)`
        : `DA (${result.current.daPercent}%→${result.projected.daPercent}%)`,
      c: result.current.daAmount,
      p: result.projected.daAmount,
    },
    { label: hraRowLabel, c: result.current.hraAmount, p: result.projected.hraAmount },
    ...(showTaRow
      ? [{ label: activeTaMode === 'fixed' ? (lang === 'hi' ? 'TA (सीधी राशि)' : 'TA (Fixed ₹)') : 'TA', c: result.current.taAmount, p: result.projected.taAmount }]
      : []),
    ...namedAllowanceRows,
    { label: lang === 'hi' ? 'कुल कमाई (Gross)' : 'Gross Salary', c: result.current.grossMonthly, p: result.projected.grossMonthly, kind: 'section' },
  ];

  const deductionRows: SlipRow[] = [
    { label: pensionDedLabel, c: -result.current.employeePensionContribution, p: -result.projected.employeePensionContribution, isDed: true },
    ...(hasOtherDedBeyondPension
      ? [{ label: lang === 'hi' ? `${pensionSchemeShort} के बाद वेतन` : `After ${pensionSchemeShort}`, c: result.current.salaryAfterPension, p: result.projected.salaryAfterPension, kind: 'after-nps' as const }]
      : []),
    ...(result.current.cghs > 0 ? [{ label: 'CGHS', c: -result.current.cghs, p: -result.projected.cghs, isDed: true }] : []),
    ...(result.current.cgegis > 0 ? [{ label: 'CGEGIS', c: -result.current.cgegis, p: -result.projected.cgegis, isDed: true }] : []),
    ...(result.current.profTax > 0 ? [{ label: lang === 'hi' ? 'प्रो. टैक्स (PT)' : 'Prof. Tax', c: -result.current.profTax, p: -result.projected.profTax, isDed: true }] : []),
    ...(result.current.otherDeductions > 0 ? [{ label: lang === 'hi' ? 'अन्य कटौती' : 'Other Ded.', c: -result.current.otherDeductions, p: -result.projected.otherDeductions, isDed: true }] : []),
    ...(showTaxRow ? [{ label: `TDS (${input.taxRegime})`, c: -result.current.monthlyTaxDeducted, p: -result.projected.monthlyTaxDeducted, isDed: true }] : []),
    ...(hasOtherDedBeyondPension
      ? [{ label: lang === 'hi' ? 'कुल कटौती' : 'Total Ded.', c: -result.current.totalDeductions, p: -result.projected.totalDeductions, isDed: true, kind: 'section' as const }]
      : []),
    { label: lang === 'hi' ? 'हाथ में नेट सैलरी' : 'Net In-Hand Pay', c: result.current.netInHandMonthly, p: result.projected.netInHandMonthly, kind: 'total' },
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

            {/* Explicit TA Box: OFF (₹0) by default — only added when user chooses */}
            <div className="hra-box">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className="field-label">{t.taBoxLabel}</span>
                <div className="segmented" role="group" aria-label="TA input mode" style={{ minInlineSize: '215px' }}>
                  <button
                    type="button"
                    aria-pressed={activeTaMode === 'none'}
                    onClick={() => handleTaModeSwitch('none')}
                  >
                    {t.taModeNone}
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeTaMode === 'fixed'}
                    onClick={() => handleTaModeSwitch('fixed')}
                  >
                    {t.taModeFixed}
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeTaMode === 'tpta'}
                    onClick={() => handleTaModeSwitch('tpta')}
                  >
                    {t.taModeAuto}
                  </button>
                </div>
              </div>

              {activeTaMode === 'none' && (
                <p className="field-hint">{t.taNoneHint}</p>
              )}

              {activeTaMode === 'fixed' && (
                <div className="field">
                  <label htmlFor="vm-custom-ta-amt" className="sr-only">{t.taBoxLabel}</label>
                  <input
                    id="vm-custom-ta-amt"
                    type="number"
                    min={0}
                    max={100000}
                    step={100}
                    placeholder="e.g. 1800, 3600"
                    value={input.customTaAmount ?? 0}
                    onChange={(e) =>
                      updateInput('customTaAmount', Math.max(0, Number(e.target.value) || 0))
                    }
                  />
                  <div className="preset-chips" style={{ marginBlock: '0.15rem 0' }}>
                    {[900, 1800, 2500, 3600, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className="chip tabular"
                        aria-pressed={(input.customTaAmount ?? 0) === amt}
                        onClick={() => updateInput('customTaAmount', amt)}
                      >
                        {formatINR(amt)}
                      </button>
                    ))}
                  </div>
                  <p className="field-hint">{t.taFixedHint}</p>
                </div>
              )}

              {activeTaMode === 'tpta' && (
                <div className="field">
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={input.higherTptaCity}
                      onChange={(e) => updateInput('higherTptaCity', e.target.checked)}
                    />
                    <span>{t.higherTpta}</span>
                  </label>
                  <p className="field-hint tabular">
                    TA = {formatINR(result.current.taAmount)}/{lang === 'hi' ? 'माह' : 'mo'} · {HIGHER_TPTA_CITIES.slice(0, 5).join(', ')}, +{HIGHER_TPTA_CITIES.length - 5}
                  </p>
                </div>
              )}
            </div>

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

            {/* Visible Optional Deductions Toggles (no hidden CGHS/CGEGIS cuts!) */}
            <div className="field">
              <span className="field-label">{t.optionalDedLabel}</span>
              <div className="ded-chips" role="group" aria-label="Optional deductions">
                <button
                  type="button"
                  className="ded-chip tabular"
                  aria-pressed={input.includeCghs}
                  onClick={() => updateInput('includeCghs', !input.includeCghs)}
                >
                  {input.includeCghs ? '✓ ' : '+ '}CGHS ({formatINR(defaultCghs)})
                </button>
                <button
                  type="button"
                  className="ded-chip tabular"
                  aria-pressed={input.cgegisAmount > 0}
                  onClick={() =>
                    updateInput('cgegisAmount', input.cgegisAmount > 0 ? 0 : defaultCgegis)
                  }
                >
                  {input.cgegisAmount > 0 ? '✓ ' : '+ '}CGEGIS ({formatINR(defaultCgegis)})
                </button>
                <button
                  type="button"
                  className="ded-chip"
                  aria-pressed={input.includeTaxInInHand}
                  onClick={() => updateInput('includeTaxInInHand', !input.includeTaxInInHand)}
                >
                  {input.includeTaxInInHand ? '✓ ' : '+ '}
                  {lang === 'hi' ? 'टैक्स (TDS)' : 'Tax (TDS)'}
                </button>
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

        {/* RIGHT COLUMN: Hero Answers → Fitment Slider → Visual NPS Equation → Grouped Slip */}
        <div className="results-stack">
          {/* 1. Prominent 2-Column Side-by-Side Hero Salary Block */}
          <div className="salary-hero" aria-live="polite">
            <div className="hero-pay-grid">
              <div className="hero-pay-card is-current">
                <span className="hero-pay-label">
                  {lang === 'hi' ? `अभी नेट सैलरी (${pensionSchemeShort} काटकर)` : `Current Net (After ${pensionSchemeShort})`}
                </span>
                <span className="hero-pay-figure tabular">{formatINR(result.current.netInHandMonthly)}</span>
                <span className="hero-pay-sub tabular">
                  Gross {formatINR(result.current.grossMonthly)} − {pensionSchemeShort} {formatINR(result.current.employeePensionContribution)}
                </span>
              </div>

              <div className="hero-pay-card is-projected">
                <span className="hero-pay-label">
                  {show8thControls
                    ? lang === 'hi'
                      ? `8th CPC नई नेट (${opts.fitmentFactor.toFixed(2)}×)`
                      : `8th CPC Net (${opts.fitmentFactor.toFixed(2)}×)`
                    : lang === 'hi'
                      ? 'कुल मासिक कमाई (Gross)'
                      : 'Gross Monthly Pay'}
                </span>
                <span className="hero-pay-figure tabular">
                  {formatINR(show8thControls ? result.projected.netInHandMonthly : result.current.grossMonthly)}
                </span>
                <span className="hero-pay-sub tabular">
                  {formatINR(show8thControls ? result.projected.netInHandAnnual : result.current.grossAnnual)} {t.perYear}
                </span>
              </div>
            </div>

            {show8thControls ? (
              <div className="hike-banner tabular">
                <span>
                  {lang === 'hi' ? 'अनुमानित मासिक बढ़ोतरी: ' : 'Est. Monthly Hike: '}
                  <strong>{formatINR(result.netDiffMonthly, true)}</strong> ({formatPct(result.netDiffPct, true)})
                </span>
                <span className="hike-banner-sub">
                  {formatINR(result.netDiffAnnual, true)} {t.perYear}
                </span>
              </div>
            ) : (
              input.pensionScheme !== 'OPS_GPF' && (
                <div className="hike-banner tabular" style={{ background: 'linear-gradient(90deg, #173463 0%, #2563eb 100%)' }}>
                  <span>
                    {lang === 'hi' ? `हर माह ${pensionSchemeShort} खाते में जमा: ` : `Monthly ${pensionSchemeShort} Deposit: `}
                    <strong>{formatINR(result.current.totalPensionDepositMonthly)}</strong> ({totalPctLabel})
                  </span>
                  <span className="hike-banner-sub">
                    {formatINR(result.current.totalPensionDepositAnnual)} {t.perYear}
                  </span>
                </div>
              )
            )}
          </div>

          {/* 2. Compact Fitment Factor Slider + Collapsible Rules */}
          {show8thControls && (
            <section className="fitment-box" aria-labelledby="fitment-heading">
              <div className="fitment-head">
                <div>
                  <h2 id="fitment-heading" style={{ fontSize: '1.08rem' }}>{t.fitmentTitle}</h2>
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

              <div className="preset-chips" role="group" aria-label="Fitment factor presets" style={{ marginBlockEnd: '0.65rem' }}>
                {FITMENT_PRESETS.map((preset) => {
                  const tag =
                    Math.abs(preset.factor - 1.92) < 0.005
                      ? lang === 'hi' ? ' कम' : ' Min'
                      : Math.abs(preset.factor - 2.28) < 0.005
                        ? lang === 'hi' ? ' औसत' : ' Mid'
                        : Math.abs(preset.factor - 2.86) < 0.005
                          ? lang === 'hi' ? ' ज़्यादा' : ' High'
                          : '';
                  return (
                    <button
                      key={preset.factor}
                      type="button"
                      className="chip tabular"
                      aria-pressed={Math.abs(opts.fitmentFactor - preset.factor) < 0.005}
                      title={lang === 'hi' ? preset.noteHi : preset.noteEn}
                      onClick={() => setOpts((prev) => ({ ...prev, fitmentFactor: preset.factor }))}
                    >
                      {preset.labelEn}{tag}
                    </button>
                  );
                })}
              </div>

              <details className="proj-details">
                <summary>
                  <span>
                    {lang === 'hi'
                      ? '8th CPC नियम बदलें (DA / HRA / TA / राउंडिंग)'
                      : 'Customize 8th CPC Rules (DA / HRA / TA / Rounding)'}
                  </span>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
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
              </details>
            </section>
          )}

          {/* 3. Visual 3-Step NPS / Pension Deduction & Total Corpus Card */}
          <section className="pension-card" aria-labelledby="pension-card-heading">
            <div className="pension-head">
              <h3 id="pension-card-heading">
                {input.pensionScheme === 'OPS_GPF'
                  ? lang === 'hi'
                    ? 'GPF कटौती और जमा हिसाब (7th CPC)'
                    : 'GPF Deduction & Deposit (7th CPC)'
                  : `${pensionSchemeShort} — ${lang === 'hi' ? 'कटौती और खाते में कुल जमा' : 'Cut & Total Monthly Deposit'}`}
              </h3>
              <span className="pension-badge">
                ✓ {input.pensionScheme === 'OPS_GPF'
                  ? lang === 'hi' ? 'केवल Basic · भत्तों से नहीं' : 'Basic only · No allowances'
                  : t.npsRuleBadge}
              </span>
            </div>

            {/* Big Readable 3-Step Equation */}
            <div className="nps-equation-bar tabular">
              <div className="nps-eq-part">
                <span>{lang === 'hi' ? 'कुल कमाई (Gross)' : 'Gross Salary'}</span>
                <strong>{formatINR(result.current.grossMonthly)}</strong>
              </div>
              <span className="nps-eq-op" aria-hidden="true">−</span>
              <div className="nps-eq-part is-minus">
                <span>
                  {input.pensionScheme === 'OPS_GPF'
                    ? `GPF (${input.gpfPercent}%)`
                    : `${pensionSchemeShort} (10% Basic+DA)`}
                </span>
                <strong>{formatINR(result.current.employeePensionContribution)}</strong>
              </div>
              <span className="nps-eq-op" aria-hidden="true">=</span>
              <div className="nps-eq-part is-result">
                <span>{lang === 'hi' ? `${pensionSchemeShort} काटकर वेतन` : `After ${pensionSchemeShort}`}</span>
                <strong>{formatINR(result.current.salaryAfterPension)}</strong>
              </div>
            </div>

            <div className="pension-grid">
              <div className="pension-stat is-cut">
                <span className="pension-stat-label">
                  {input.pensionScheme === 'OPS_GPF'
                    ? lang === 'hi' ? `आपकी कटौती (${input.gpfPercent}%)` : `Your Cut (${input.gpfPercent}%)`
                    : t.npsEmpLabel}
                </span>
                <span className="pension-stat-value tabular">
                  −{formatINR(result.current.employeePensionContribution)}
                </span>
                <span className="pension-stat-sub tabular">
                  {lang === 'hi' ? 'आधार: ' : 'Base: '}
                  {formatINR(result.current.pensionBase)}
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
                    ? lang === 'hi' ? 'OPS पेंशन अलग से' : 'Assured OPS'
                    : lang === 'hi' ? 'स्लिप से अलग योगदान' : 'Outside slip'}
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
                    ? `कटौती −${formatINR(result.projected.employeePensionContribution)} · ${pensionSchemeShort} के बाद ${formatINR(result.projected.salaryAfterPension)}`
                    : `Cut −${formatINR(result.projected.employeePensionContribution)} · After Cut ${formatINR(result.projected.salaryAfterPension)}`}
                </span>
                <span style={{ color: 'var(--primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {lang === 'hi' ? 'कुल जमा: ' : 'Total: '}
                  {formatINR(result.projected.totalPensionDepositMonthly)}/{lang === 'hi' ? 'माह' : 'mo'}
                </span>
              </div>
            )}
          </section>

          {/* 4. Action Buttons */}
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

          {/* 5. Punchy Plain-Language Math Breakdown */}
          {show8thControls && (
            <div className="insight-box tabular">
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>{lang === 'hi' ? 'बढ़ोतरी का सीधा गणित:' : 'Simple Hike Math:'}</strong>{' '}
                {lang === 'hi' ? (
                  <span>
                    Basic <strong>{formatINR(result.basicDiff, true)}</strong>{' '}
                    − DA मर्जर <strong>{formatINR(result.current.daAmount - result.projected.daAmount)}</strong>
                    {showTaRow && result.projected.taAmount - result.current.taAmount !== 0 && (
                      <> · TA <strong>{formatINR(result.projected.taAmount - result.current.taAmount, true)}</strong></>
                    )}{' '}
                    · {pensionSchemeShort} <strong>{formatINR(result.current.employeePensionContribution - result.projected.employeePensionContribution, true)}</strong>
                    {showTaxRow && result.projected.monthlyTaxDeducted - result.current.monthlyTaxDeducted !== 0 && (
                      <> · TDS <strong>{formatINR(result.current.monthlyTaxDeducted - result.projected.monthlyTaxDeducted, true)}</strong></>
                    )}{' '}
                    = <strong>{formatINR(result.netDiffMonthly, true)}/माह ({formatPct(result.netDiffPct, true)})</strong>
                  </span>
                ) : (
                  <span>
                    Basic <strong>{formatINR(result.basicDiff, true)}</strong>{' '}
                    − DA reset <strong>{formatINR(result.current.daAmount - result.projected.daAmount)}</strong>
                    {showTaRow && result.projected.taAmount - result.current.taAmount !== 0 && (
                      <> · TA <strong>{formatINR(result.projected.taAmount - result.current.taAmount, true)}</strong></>
                    )}{' '}
                    · {pensionSchemeShort} <strong>{formatINR(result.current.employeePensionContribution - result.projected.employeePensionContribution, true)}</strong>
                    {showTaxRow && result.projected.monthlyTaxDeducted - result.current.monthlyTaxDeducted !== 0 && (
                      <> · TDS <strong>{formatINR(result.current.monthlyTaxDeducted - result.projected.monthlyTaxDeducted, true)}</strong></>
                    )}{' '}
                    = <strong>{formatINR(result.netDiffMonthly, true)}/mo ({formatPct(result.netDiffPct, true)})</strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 6. Grouped 3-Section Side-by-Side Slip Table (No +/- line breaks!) */}
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div tabIndex={0} role="region" aria-labelledby="salary-breakdown-caption" className="table-wrapper" style={{ border: 0 }}>
              <table className="vm-table slip-grid">
                <caption id="salary-breakdown-caption">{t.breakdownTitle}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.colComponent}</th>
                    <th scope="col">{lang === 'hi' ? '7th' : '7th'}</th>
                    {show8thControls && <th scope="col">{lang === 'hi' ? '8th' : '8th'}</th>}
                    {show8thControls && <th scope="col">{lang === 'hi' ? 'अंतर' : 'Diff'}</th>}
                  </tr>
                </thead>
                <tbody>
                  <tr className="row-group-head">
                    <th colSpan={show8thControls ? 4 : 2} scope="colgroup">1. {t.secEarnings}</th>
                  </tr>
                  {earningsRows.map((row) => {
                    const diff = row.p - row.c;
                    const diffCls = diff > 0 ? 'delta-pos' : diff < 0 ? 'delta-neg' : 'delta-zero';
                    return (
                      <tr key={row.label} className={row.kind === 'section' ? 'row-section' : undefined}>
                        <th scope="row">{row.label}</th>
                        <td>{formatINR(row.c)}</td>
                        {show8thControls && <td>{formatINR(row.p)}</td>}
                        {show8thControls && <td className={diffCls}>{formatINR(diff, true)}</td>}
                      </tr>
                    );
                  })}

                  <tr className="row-group-head">
                    <th colSpan={show8thControls ? 4 : 2} scope="colgroup">2. {t.secDeductions}</th>
                  </tr>
                  {deductionRows.map((row) => {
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
                        <td>{formatINR(row.c)}</td>
                        {show8thControls && <td>{formatINR(row.p)}</td>}
                        {show8thControls && <td className={diffCls}>{formatINR(diff, true)}</td>}
                      </tr>
                    );
                  })}

                  {showBonusRow && (
                    <>
                      <tr className="row-group-head">
                        <th colSpan={show8thControls ? 4 : 2} scope="colgroup">3. {t.secRetirement}</th>
                      </tr>
                      <tr className="row-bonus">
                        <th scope="row">
                          {lang === 'hi' ? `सरकारी ${pensionSchemeShort} (${employerPctLabel})` : `Govt ${pensionSchemeShort} (${employerPctLabel})`}
                        </th>
                        <td>{formatINR(result.current.employerPensionContribution)}</td>
                        {show8thControls && <td>{formatINR(result.projected.employerPensionContribution)}</td>}
                        {show8thControls && (
                          <td className="delta-pos">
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
                          {lang === 'hi' ? `कुल जमा (${totalPctLabel})` : `Total Deposit (${totalPctLabel})`}
                        </th>
                        <td>{formatINR(result.current.totalPensionDepositMonthly)}</td>
                        {show8thControls && <td>{formatINR(result.projected.totalPensionDepositMonthly)}</td>}
                        {show8thControls && (
                          <td className="delta-pos">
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
            <span className="field-hint">{lang === 'hi' ? 'बढ़ोतरी' : 'Hike'}</span>
            <strong>{formatINR(result.netDiffMonthly, true)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
