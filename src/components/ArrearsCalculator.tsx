import { useMemo, useState } from 'react';
import { PAY_MATRIX_LEVELS, getLevelSpec } from '../data/payMatrix';
import { CURRENT_RATES, FITMENT_PRESETS } from '../data/rates';
import {
  DEFAULT_SALARY_INPUT,
  calculate8thCpc,
  calculateArrears,
  formatINR,
} from '../lib/calculator';
import { useLang } from '../lib/useLang';

function diffMonthsInclusive(startYm: string, endYm: string): number {
  const [sy, sm] = startYm.split('-').map(Number);
  const [ey, em] = endYm.split('-').map(Number);
  if (!sy || !sm || !ey || !em) return 0;
  return Math.max(0, (ey - sy) * 12 + (em - sm) + 1);
}

export default function ArrearsCalculator() {
  const lang = useLang();
  const [level, setLevel] = useState('7');
  const [cellIndex, setCellIndex] = useState(1);
  const [fitmentFactor, setFitmentFactor] = useState(2.28);
  const [effectiveMonth, setEffectiveMonth] = useState('2026-01');
  const [payoutMonth, setPayoutMonth] = useState('2027-06');
  const [approxTaxPct, setApproxTaxPct] = useState(15);

  const spec = getLevelSpec(level);
  const months = useMemo(
    () => diffMonthsInclusive(effectiveMonth, payoutMonth),
    [effectiveMonth, payoutMonth]
  );

  const comparison = useMemo(
    () =>
      calculate8thCpc(
        { ...DEFAULT_SALARY_INPUT, level, cellIndex, daPercent: CURRENT_RATES.daPercent },
        {
          fitmentFactor,
          roundBasicTo100: true,
          projectedDaPercent: 0,
          hraMode: 'RESET_24_16_8',
          taMode: 'KEEP_7TH_BASE',
        }
      ),
    [level, cellIndex, fitmentFactor]
  );

  const arrears = useMemo(
    () =>
      calculateArrears(
        comparison.grossDiff,
        comparison.projected.employeePensionContribution -
          comparison.current.employeePensionContribution,
        months,
        approxTaxPct
      ),
    [comparison, months, approxTaxPct]
  );

  return (
    <div className="calc-layout">
      <section className="card">
        <div className="card-header">
          <h2 style={{ fontSize: '1.1rem' }}>
            {lang === 'hi' ? 'एरियर गणना विवरण' : 'Arrears Period & Profile'}
          </h2>
        </div>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="arr-level">{lang === 'hi' ? 'पे लेवल' : 'Pay Level (7th CPC)'}</label>
            <select
              id="arr-level"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setCellIndex(1);
              }}
            >
              {PAY_MATRIX_LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} — {l.oldBandAndGp}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="arr-cell">{lang === 'hi' ? 'सेल / मूल वेतन' : 'Cell / Basic Pay'}</label>
            <select
              id="arr-cell"
              value={Math.min(cellIndex, spec.cells.length)}
              onChange={(e) => setCellIndex(Number(e.target.value))}
            >
              {spec.cells.map((v, idx) => (
                <option key={idx} value={idx + 1}>
                  Cell {idx + 1} — {formatINR(v)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="arr-factor">
              {lang === 'hi' ? 'अनुमानित फिटमेंट फैक्टर' : 'Expected Fitment Factor'}:{' '}
              <strong className="tabular">{fitmentFactor.toFixed(2)}×</strong>
            </label>
            <div className="preset-chips" style={{ marginBlock: '0.2rem' }}>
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

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="arr-start">{lang === 'hi' ? 'प्रभावी माह (From)' : 'Effective Month'}</label>
              <input
                id="arr-start"
                type="month"
                value={effectiveMonth}
                onChange={(e) => setEffectiveMonth(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="arr-end">{lang === 'hi' ? 'भुगतान माह (To)' : 'Payout Month'}</label>
              <input
                id="arr-end"
                type="month"
                value={payoutMonth}
                onChange={(e) => setPayoutMonth(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="arr-tax">
              {lang === 'hi' ? 'अनुमानित इनकम टैक्स स्लैब (%)' : 'Approx. Marginal Tax Slab (%)'}
            </label>
            <select
              id="arr-tax"
              value={approxTaxPct}
              onChange={(e) => setApproxTaxPct(Number(e.target.value))}
            >
              <option value={0}>0% (Under ₹12.75L)</option>
              <option value={5}>5%</option>
              <option value={10}>10%</option>
              <option value={15}>15%</option>
              <option value={20}>20%</option>
              <option value={25}>25%</option>
              <option value={30}>30%</option>
            </select>
          </div>
        </div>
      </section>

      <div className="results-stack">
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">{lang === 'hi' ? 'कुल अवधि' : 'Arrears Duration'}</span>
            <span className="kpi-figure tabular">{months} mo</span>
            <span className="kpi-sub tabular">
              {formatINR(comparison.grossDiff, true)} / mo gross diff
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">{lang === 'hi' ? 'कुल ग्रॉस एरियर' : 'Gross Lump-Sum Arrears'}</span>
            <span className="kpi-figure tabular">{formatINR(arrears.grossArrears)}</span>
            <span className="kpi-sub tabular">Before NPS/UPS &amp; TDS</span>
          </div>
          <div className="kpi-card kpi-highlight">
            <span className="kpi-label">{lang === 'hi' ? 'अनुमानित इन-हैंड एरियर' : 'Est. Net In-Hand Arrears'}</span>
            <span className="kpi-figure tabular">{formatINR(arrears.netLumpSumEstimate)}</span>
            <span className="kpi-sub tabular">After NPS/UPS &amp; est. tax</span>
          </div>
        </div>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div tabIndex={0} role="region" aria-labelledby="arrears-table-caption" className="table-wrapper" style={{ border: 0 }}>
            <table className="vm-table stack-mobile">
              <caption id="arrears-table-caption">
                {lang === 'hi' ? 'एरियर गणना का पूरा विवरण' : 'Arrears Lump-Sum Breakdown'}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Monthly</th>
                  <th scope="col">Total ({months} Months)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">{lang === 'hi' ? 'ग्रॉस वेतन अंतर' : 'Gross Salary Difference'}</th>
                  <td data-label="Monthly">{formatINR(comparison.grossDiff)}</td>
                  <td data-label={`Total (${months} mo)`}>{formatINR(arrears.grossArrears)}</td>
                </tr>
                <tr>
                  <th scope="row">{lang === 'hi' ? 'अतिरिक्त NPS/UPS कटौती (10%)' : 'Extra NPS / UPS Deduction (10%)'}</th>
                  <td data-label="Monthly">
                    {formatINR(-(comparison.projected.employeePensionContribution - comparison.current.employeePensionContribution))}
                  </td>
                  <td data-label={`Total (${months} mo)`} className="delta-neg">
                    {formatINR(-arrears.pensionContributionShare)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">{lang === 'hi' ? `अनुमानित TDS (${approxTaxPct}%)` : `Estimated TDS Impact (${approxTaxPct}%)`}</th>
                  <td data-label="Monthly">—</td>
                  <td data-label={`Total (${months} mo)`} className="delta-neg">
                    {formatINR(-arrears.estimatedTaxableExtra)}
                  </td>
                </tr>
                <tr className="row-total">
                  <th scope="row">{lang === 'hi' ? 'बैंक खाते में अनुमानित राशि' : 'Estimated Net Arrears Credit'}</th>
                  <td data-label="Monthly">—</td>
                  <td data-label={`Total (${months} mo)`}>{formatINR(arrears.netLumpSumEstimate)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
