import { useMemo, useRef, useState, useEffect } from 'react';
import { CURRENT_RATES, FITMENT_PRESETS } from '../data/rates';
import { calculatePensionProjection, formatINR, formatPct } from '../lib/calculator';
import { useLang } from '../lib/useLang';

export default function PensionCalculator() {
  const lang = useLang();
  const [scheme, setScheme] = useState<'UPS' | 'OPS' | 'NPS'>('UPS');
  const [lastBasic, setLastBasic] = useState(60000);
  const [fitmentFactor, setFitmentFactor] = useState(2.28);
  const [currentDr, setCurrentDr] = useState(CURRENT_RATES.daPercent);
  const [projectedDr, setProjectedDr] = useState(0);
  const sliderRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.style.setProperty('--attr-min', el.min || '1.5');
    el.style.setProperty('--attr-max', el.max || '4.0');
    el.style.setProperty('--control-value', String(fitmentFactor));
  }, [fitmentFactor]);

  const res = useMemo(
    () => calculatePensionProjection(lastBasic, fitmentFactor, currentDr, projectedDr, scheme),
    [lastBasic, fitmentFactor, currentDr, projectedDr, scheme]
  );

  return (
    <div className="calc-layout">
      <section className="card">
        <div className="card-header">
          <h2 style={{ fontSize: '1.1rem' }}>
            {lang === 'hi' ? 'पेंशन और DR विवरण' : 'Pension & DR Inputs'}
          </h2>
        </div>

        <div className="field-grid">
          <div className="field">
            <span className="field-label">{lang === 'hi' ? 'पेंशन योजना' : 'Pension Scheme'}</span>
            <div className="segmented" role="group" aria-label="Pension scheme">
              {(['UPS', 'OPS', 'NPS'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={scheme === s}
                  onClick={() => setScheme(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <p className="field-hint">
              {scheme === 'UPS'
                ? 'UPS (w.e.f. 1 Apr 2025): Assured 50% of 12-month avg Basic Pay after 25 yrs (min ₹10,000) + DR.'
                : scheme === 'OPS'
                  ? 'OPS: 50% of Last Drawn Basic Pay + Dearness Relief (DR).'
                  : 'NPS: Market-linked annuity; this compares illustrative 50% equivalent baseline.'}
            </p>
          </div>

          <div className="field">
            <label htmlFor="pen-basic">
              {lang === 'hi' ? 'अंतिम/औसत मूल वेतन (₹)' : 'Last / 12-mo Avg Basic Pay (₹)'}
            </label>
            <input
              id="pen-basic"
              type="number"
              min={18000}
              max={250000}
              step={100}
              value={lastBasic}
              onChange={(e) => setLastBasic(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="pen-dr-now">{lang === 'hi' ? 'वर्तमान DR (%)' : 'Current DR (%)'}</label>
              <input
                id="pen-dr-now"
                type="number"
                min={0}
                max={200}
                value={currentDr}
                onChange={(e) => setCurrentDr(Number(e.target.value) || 0)}
              />
            </div>
            <div className="field">
              <label htmlFor="pen-dr-next">{lang === 'hi' ? '8th CPC DR (%)' : '8th CPC DR (%)'}</label>
              <input
                id="pen-dr-next"
                type="number"
                min={0}
                max={150}
                value={projectedDr}
                onChange={(e) => setProjectedDr(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="field">
            <div className="fitment-head">
              <label htmlFor="pen-slider">{lang === 'hi' ? 'फिटमेंट फैक्टर' : 'Fitment Factor'}</label>
              <strong className="tabular" style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>
                {fitmentFactor.toFixed(2)}×
              </strong>
            </div>
            <input
              ref={sliderRef}
              id="pen-slider"
              className="vm-slider"
              type="range"
              min="1.50"
              max="4.00"
              step="0.01"
              value={fitmentFactor}
              onChange={(e) => setFitmentFactor(Number(e.target.value))}
            />
            <div className="preset-chips" style={{ marginBlock: 0 }}>
              {FITMENT_PRESETS.slice(0, 6).map((p) => (
                <button
                  key={p.factor}
                  type="button"
                  className="chip"
                  aria-pressed={Math.abs(fitmentFactor - p.factor) < 0.005}
                  onClick={() => setFitmentFactor(p.factor)}
                >
                  {p.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="results-stack">
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">{lang === 'hi' ? 'वर्तमान मासिक पेंशन' : 'Current Monthly Pension'}</span>
            <span className="kpi-figure tabular">{formatINR(res.currentTotalPension)}</span>
            <span className="kpi-sub tabular">Basic {formatINR(res.currentBasicPension)} + {currentDr}% DR</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">{lang === 'hi' ? '8th CPC अनुमानित पेंशन' : '8th CPC Est. Pension'}</span>
            <span className="kpi-figure tabular">{formatINR(res.projectedTotalPension)}</span>
            <span className="kpi-sub tabular">Basic {formatINR(res.projectedBasicPension)} + {projectedDr}% DR</span>
          </div>
          <div className="kpi-card kpi-highlight">
            <span className="kpi-label">{lang === 'hi' ? 'मासिक बढ़ोतरी' : 'Monthly Increase'}</span>
            <span className="kpi-figure tabular">{formatINR(res.monthlyIncrease, true)}</span>
            <span className="kpi-sub tabular">
              {formatPct(res.hikePct, true)} · {formatINR(res.annualIncrease, true)} / yr
            </span>
          </div>
        </div>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div tabIndex={0} role="region" aria-labelledby="pension-table-caption" className="table-wrapper" style={{ border: 0 }}>
            <table className="vm-table stack-mobile">
              <caption id="pension-table-caption">
                {lang === 'hi' ? 'पेंशन और पारिवारिक पेंशन तुलना' : 'Pension & Family Pension Comparison'}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Component</th>
                  <th scope="col">7th CPC (Now)</th>
                  <th scope="col">8th CPC (Est.)</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Basic Pension (50%)</th>
                  <td data-label="7th CPC">{formatINR(res.currentBasicPension)}</td>
                  <td data-label="8th CPC">{formatINR(res.projectedBasicPension)}</td>
                  <td data-label="Change" className="delta-pos">{formatINR(res.projectedBasicPension - res.currentBasicPension, true)}</td>
                </tr>
                <tr>
                  <th scope="row">Dearness Relief (DR)</th>
                  <td data-label="7th CPC">{formatINR(res.currentDrAmount)}</td>
                  <td data-label="8th CPC">{formatINR(res.projectedDrAmount)}</td>
                  <td data-label="Change" className={res.projectedDrAmount >= res.currentDrAmount ? 'delta-pos' : 'delta-neg'}>
                    {formatINR(res.projectedDrAmount - res.currentDrAmount, true)}
                  </td>
                </tr>
                <tr className="row-total">
                  <th scope="row">Total Monthly Pension</th>
                  <td data-label="7th CPC">{formatINR(res.currentTotalPension)}</td>
                  <td data-label="8th CPC">{formatINR(res.projectedTotalPension)}</td>
                  <td data-label="Change">{formatINR(res.monthlyIncrease, true)}</td>
                </tr>
                <tr className="row-bonus">
                  <th scope="row">Family Pension (60% incl. DR)</th>
                  <td data-label="7th CPC">{formatINR(res.familyPensionCurrent)}</td>
                  <td data-label="8th CPC">{formatINR(res.familyPensionProjected)}</td>
                  <td data-label="Change" className="delta-pos">{formatINR(res.familyPensionProjected - res.familyPensionCurrent, true)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
