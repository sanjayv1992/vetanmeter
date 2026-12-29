import { useMemo, useState } from 'react';
import { calculateIncomeTax2026, formatINR } from '../lib/calculator';
import { useLang } from '../lib/useLang';

export default function TaxComparator() {
  const lang = useLang();
  const [annualGross, setAnnualGross] = useState(1450000);
  const [sec80c, setSec80c] = useState(150000);
  const [sec80d, setSec80d] = useState(25000);
  const [hraExemption, setHraExemption] = useState(120000);
  const [homeLoanInterest, setHomeLoanInterest] = useState(0);
  const [nps80ccd1b, setNps80ccd1b] = useState(50000);

  const oldTotalDed = sec80c + sec80d + hraExemption + homeLoanInterest + nps80ccd1b;
  const newTax = useMemo(() => calculateIncomeTax2026(annualGross, 'NEW', 0), [annualGross]);
  const oldTax = useMemo(() => calculateIncomeTax2026(annualGross, 'OLD', oldTotalDed), [annualGross, oldTotalDed]);

  const betterRegime = newTax.annualTax <= oldTax.annualTax ? 'NEW' : 'OLD';
  const savings = Math.abs(newTax.annualTax - oldTax.annualTax);

  return (
    <div className="calc-layout">
      <section className="card">
        <div className="card-header">
          <h2 style={{ fontSize: '1.1rem' }}>
            {lang === 'hi' ? 'वार्षिक वेतन और छूट (TY 2026-27)' : 'Annual Salary & Old Regime Deductions'}
          </h2>
        </div>

        <div className="field-grid">
          <div className="field">
            <label htmlFor="tax-gross">{lang === 'hi' ? 'कुल वार्षिक ग्रॉस वेतन (₹)' : 'Annual Gross Salary (₹)'}</label>
            <input
              id="tax-gross"
              type="number"
              min={0}
              step={10000}
              value={annualGross}
              onChange={(e) => setAnnualGross(Math.max(0, Number(e.target.value) || 0))}
            />
            <div className="preset-chips" style={{ marginBlock: '0.2rem' }}>
              {[1000000, 1275000, 1500000, 1800000, 2400000].map((v) => (
                <button
                  key={v}
                  type="button"
                  className="chip"
                  aria-pressed={annualGross === v}
                  onClick={() => setAnnualGross(v)}
                >
                  ₹{(v / 100000).toFixed(v % 100000 === 0 ? 0 : 2)}L
                </button>
              ))}
            </div>
          </div>

          <p className="field-hint">
            {lang === 'hi'
              ? 'नीचे दी गई छूट केवल ओल्ड रिजीम पर लागू होती हैं:'
              : 'Deductions below apply only to the Old Regime:'}
          </p>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="tax-80c">80C (PF/NPS/PPF/LIC)</label>
              <input id="tax-80c" type="number" min={0} max={150000} step={5000} value={sec80c} onChange={(e) => setSec80c(Math.min(150000, Number(e.target.value) || 0))} />
            </div>
            <div className="field">
              <label htmlFor="tax-80ccd">NPS 80CCD(1B)</label>
              <input id="tax-80ccd" type="number" min={0} max={50000} step={5000} value={nps80ccd1b} onChange={(e) => setNps80ccd1b(Math.min(50000, Number(e.target.value) || 0))} />
            </div>
          </div>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="tax-hra">HRA Exemption (₹/yr)</label>
              <input id="tax-hra" type="number" min={0} step={5000} value={hraExemption} onChange={(e) => setHraExemption(Math.max(0, Number(e.target.value) || 0))} />
            </div>
            <div className="field">
              <label htmlFor="tax-80d">80D Health Insurance</label>
              <input id="tax-80d" type="number" min={0} max={100000} step={5000} value={sec80d} onChange={(e) => setSec80d(Math.max(0, Number(e.target.value) || 0))} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="tax-hl">Home Loan Interest (Sec 24b, max ₹2L)</label>
            <input id="tax-hl" type="number" min={0} max={200000} step={10000} value={homeLoanInterest} onChange={(e) => setHomeLoanInterest(Math.min(200000, Number(e.target.value) || 0))} />
          </div>
        </div>
      </section>

      <div className="results-stack">
        <div className="kpi-grid">
          <div className={`kpi-card ${betterRegime === 'NEW' ? 'kpi-highlight' : ''}`}>
            <span className="kpi-label">New Regime (Default)</span>
            <span className="kpi-figure tabular">{formatINR(newTax.annualTax)}</span>
            <span className="kpi-sub tabular">{formatINR(newTax.monthlyTds)} / mo TDS</span>
          </div>
          <div className={`kpi-card ${betterRegime === 'OLD' ? 'kpi-highlight' : ''}`}>
            <span className="kpi-label">Old Regime</span>
            <span className="kpi-figure tabular">{formatINR(oldTax.annualTax)}</span>
            <span className="kpi-sub tabular">{formatINR(oldTax.monthlyTds)} / mo TDS</span>
          </div>
          <div className="kpi-card kpi-highlight">
            <span className="kpi-label">{lang === 'hi' ? 'बेहतर विकल्प' : 'Recommended'}</span>
            <span className="kpi-figure">{betterRegime === 'NEW' ? 'New Regime' : 'Old Regime'}</span>
            <span className="kpi-sub tabular">Saves {formatINR(savings)} / yr</span>
          </div>
        </div>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div tabIndex={0} role="region" aria-labelledby="tax-table-caption" className="table-wrapper" style={{ border: 0 }}>
            <table className="vm-table stack-mobile">
              <caption id="tax-table-caption">Tax Year 2026-27 (Income-tax Act, 2025) Detailed Comparison</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">New Regime</th>
                  <th scope="col">Old Regime</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Annual Gross Salary</th>
                  <td data-label="New Regime">{formatINR(newTax.annualGross)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.annualGross)}</td>
                </tr>
                <tr>
                  <th scope="row">Standard Deduction</th>
                  <td data-label="New Regime">{formatINR(newTax.standardDeduction)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.standardDeduction)}</td>
                </tr>
                <tr>
                  <th scope="row">Other Exemptions / Deductions</th>
                  <td data-label="New Regime">{formatINR(0)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.otherDeductions)}</td>
                </tr>
                <tr className="row-section">
                  <th scope="row">Taxable Income</th>
                  <td data-label="New Regime">{formatINR(newTax.taxableIncome)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.taxableIncome)}</td>
                </tr>
                <tr>
                  <th scope="row">Slab Tax (Before Rebate)</th>
                  <td data-label="New Regime">{formatINR(newTax.slabTaxBeforeRebate)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.slabTaxBeforeRebate)}</td>
                </tr>
                <tr>
                  <th scope="row">Rebate + Marginal Relief</th>
                  <td data-label="New Regime" className="delta-pos">{formatINR(-(newTax.rebate + newTax.marginalRelief))}</td>
                  <td data-label="Old Regime" className="delta-pos">{formatINR(-oldTax.rebate)}</td>
                </tr>
                <tr>
                  <th scope="row">Health &amp; Education Cess (4%)</th>
                  <td data-label="New Regime">{formatINR(newTax.cess)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.cess)}</td>
                </tr>
                <tr className="row-total">
                  <th scope="row">Total Annual Tax</th>
                  <td data-label="New Regime">{formatINR(newTax.annualTax)}</td>
                  <td data-label="Old Regime">{formatINR(oldTax.annualTax)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
