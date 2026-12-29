import { useMemo, useState } from 'react';
import { PAY_MATRIX_LEVELS, getLevelSpec } from '../data/payMatrix';
import { CURRENT_RATES, DA_HISTORY_7TH_CPC } from '../data/rates';
import { formatINR } from '../lib/calculator';
import { useLang } from '../lib/useLang';

export default function DaCalculator() {
  const lang = useLang();
  const [level, setLevel] = useState('7');
  const [customBasic, setCustomBasic] = useState(44900);
  const [currentDa, setCurrentDa] = useState(CURRENT_RATES.daPercent);
  const [expectedDa, setExpectedDa] = useState(CURRENT_RATES.daExpectedJan2027);

  const basic = useMemo(() => {
    if (level === 'custom') return Math.max(0, customBasic);
    return getLevelSpec(level).cells[0];
  }, [level, customBasic]);

  const nowAmt = Math.round((basic * currentDa) / 100);
  const nextAmt = Math.round((basic * expectedDa) / 100);
  const monthlyJump = nextAmt - nowAmt;

  return (
    <div className="results-stack">
      <div className="calc-layout">
        <section className="card">
          <div className="card-header">
            <h2 style={{ fontSize: '1.1rem' }}>
              {lang === 'hi' ? 'DA बढ़ोतरी इनपुट' : 'DA Hike Inputs'}
            </h2>
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="da-level">{lang === 'hi' ? 'पे लेवल या बेसिक चुनें' : 'Select Level or Custom Basic'}</label>
              <select
                id="da-level"
                value={level}
                onChange={(e) => {
                  const val = e.target.value;
                  setLevel(val);
                  if (val !== 'custom') setCustomBasic(getLevelSpec(val).cells[0]);
                }}
              >
                {PAY_MATRIX_LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label} — Entry {formatINR(l.cells[0])}
                  </option>
                ))}
                <option value="custom">{lang === 'hi' ? 'कस्टम बेसिक पे' : 'Custom Basic Pay'}</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="da-basic">{lang === 'hi' ? 'मूल वेतन (₹)' : 'Basic Pay (₹)'}</label>
              <input
                id="da-basic"
                type="number"
                min={10000}
                step={100}
                value={basic}
                onChange={(e) => {
                  setLevel('custom');
                  setCustomBasic(Number(e.target.value) || 0);
                }}
              />
            </div>

            <div className="field-row-2">
              <div className="field">
                <label htmlFor="da-now">{lang === 'hi' ? 'वर्तमान DA (%)' : 'Current DA (%)'}</label>
                <input
                  id="da-now"
                  type="number"
                  min={0}
                  max={200}
                  value={currentDa}
                  onChange={(e) => setCurrentDa(Number(e.target.value) || 0)}
                />
              </div>
              <div className="field">
                <label htmlFor="da-next">{lang === 'hi' ? 'अनुमानित नया DA (%)' : 'Expected New DA (%)'}</label>
                <input
                  id="da-next"
                  type="number"
                  min={0}
                  max={200}
                  value={expectedDa}
                  onChange={(e) => setExpectedDa(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="preset-chips">
              {[64, 65, 66, 67, 68].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className="chip"
                  aria-pressed={expectedDa === pct}
                  onClick={() => setExpectedDa(pct)}
                >
                  {pct}% DA
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="results-stack">
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">{lang === 'hi' ? `वर्तमान DA (${currentDa}%)` : `Current DA (${currentDa}%)`}</span>
              <span className="kpi-figure tabular">{formatINR(nowAmt)}</span>
              <span className="kpi-sub tabular">{formatINR(nowAmt * 12)} / yr</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">{lang === 'hi' ? `नया अनुमानित DA (${expectedDa}%)` : `Projected DA (${expectedDa}%)`}</span>
              <span className="kpi-figure tabular">{formatINR(nextAmt)}</span>
              <span className="kpi-sub tabular">{formatINR(nextAmt * 12)} / yr</span>
            </div>
            <div className="kpi-card kpi-highlight">
              <span className="kpi-label">{lang === 'hi' ? 'अतिरिक्त मासिक लाभ' : 'Monthly Extra DA'}</span>
              <span className="kpi-figure tabular">{formatINR(monthlyJump, true)}</span>
              <span className="kpi-sub tabular">
                {formatINR(monthlyJump * 6, true)} / 6 months arrear
              </span>
            </div>
          </div>

          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div tabIndex={0} role="region" aria-labelledby="da-history-caption" className="table-wrapper" style={{ border: 0, maxBlockSize: '420px' }}>
              <table className="vm-table">
                <caption id="da-history-caption">
                  {lang === 'hi' ? '7th CPC DA दर इतिहास (2016–2026)' : 'Official 7th CPC DA Rate History (2016–2026)'}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Effective From</th>
                    <th scope="col">DA Rate</th>
                    <th scope="col">Change</th>
                    <th scope="col" style={{ textAlign: 'start' }}>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {[...DA_HISTORY_7TH_CPC].reverse().map((row) => (
                    <tr key={row.effectiveFrom}>
                      <th scope="row">{row.effectiveFrom}</th>
                      <td><strong>{row.rate}%</strong></td>
                      <td className={row.change > 0 ? 'delta-pos' : 'delta-zero'}>
                        {row.change > 0 ? `+${row.change}%` : '—'}
                      </td>
                      <td style={{ textAlign: 'start', whiteSpace: 'normal' }}>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
