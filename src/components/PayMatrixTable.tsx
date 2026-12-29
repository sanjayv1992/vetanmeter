import { useMemo, useState } from 'react';
import { PAY_MATRIX_LEVELS } from '../data/payMatrix';
import { FITMENT_PRESETS } from '../data/rates';
import { formatINR, roundToNearest100 } from '../lib/calculator';
import { useLang } from '../lib/useLang';

export default function PayMatrixTable() {
  const lang = useLang();
  const [group, setGroup] = useState<'all' | '1-5' | '6-9' | '10-12' | '13-18'>('1-5');
  const [query, setQuery] = useState('');
  const [preview8th, setPreview8th] = useState(false);
  const [factor, setFactor] = useState(2.28);

  const visibleLevels = useMemo(() => {
    let list = PAY_MATRIX_LEVELS;
    if (group === '1-5') list = PAY_MATRIX_LEVELS.filter((l) => l.numericLevel <= 5);
    if (group === '6-9') list = PAY_MATRIX_LEVELS.filter((l) => l.numericLevel >= 6 && l.numericLevel <= 9);
    if (group === '10-12') list = PAY_MATRIX_LEVELS.filter((l) => l.numericLevel >= 10 && l.numericLevel <= 12);
    if (group === '13-18') list = PAY_MATRIX_LEVELS.filter((l) => l.numericLevel >= 13);

    const q = query.trim().toLowerCase();
    if (q) {
      list = PAY_MATRIX_LEVELS.filter(
        (l) =>
          l.label.toLowerCase().includes(q) ||
          l.oldBandAndGp.toLowerCase().includes(q) ||
          l.samplePostsEn.toLowerCase().includes(q) ||
          l.samplePostsHi.toLowerCase().includes(q)
      );
    }
    return list;
  }, [group, query]);

  const maxCells = useMemo(
    () => Math.max(...visibleLevels.map((l) => l.cells.length), 1),
    [visibleLevels]
  );

  return (
    <div className="results-stack">
      <section className="card">
        <div className="field-grid">
          <div className="field-row-2">
            <div className="field">
              <label htmlFor="pm-search">{lang === 'hi' ? 'लेवल, ग्रेड पे या पद खोजें' : 'Search Level, Grade Pay, or Post'}</label>
              <input
                id="pm-search"
                type="search"
                placeholder="e.g. Level 7, 4600, Inspector, MTS..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="field">
              <span className="field-label">{lang === 'hi' ? 'लेवल ग्रुप' : 'Level Group'}</span>
              <div className="segmented" role="group" aria-label="Pay level groups">
                {(
                  [
                    ['1-5', 'L1–5'],
                    ['6-9', 'L6–9'],
                    ['10-12', 'L10–12'],
                    ['13-18', 'L13–18'],
                    ['all', 'All'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={group === val && !query}
                    onClick={() => {
                      setQuery('');
                      setGroup(val);
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <label className="check-row">
              <input
                type="checkbox"
                checked={preview8th}
                onChange={(e) => setPreview8th(e.target.checked)}
              />
              <strong>
                {lang === 'hi'
                  ? `8th CPC अनुमानित मैट्रिक्स देखें (${factor.toFixed(2)}×)`
                  : `Preview projected 8th CPC Matrix (${factor.toFixed(2)}×)`}
              </strong>
            </label>

            {preview8th && (
              <div className="preset-chips" style={{ marginBlock: 0 }}>
                {FITMENT_PRESETS.slice(0, 6).map((p) => (
                  <button
                    key={p.factor}
                    type="button"
                    className="chip"
                    aria-pressed={Math.abs(factor - p.factor) < 0.005}
                    onClick={() => setFactor(p.factor)}
                  >
                    {p.labelEn}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="pay-matrix-caption"
          className="table-wrapper"
          style={{ border: 0, maxBlockSize: 'min(640px, 78vh)' }}
        >
          <table className="vm-table">
            <caption id="pay-matrix-caption">
              {preview8th
                ? `Illustrative 8th CPC Matrix Preview (${factor.toFixed(2)}× rounded to nearest ₹100)`
                : 'Official 7th CPC Civilian Pay Matrix (Levels 1–18 + 13A)'}
            </caption>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: 'start' }}>Cell</th>
                {visibleLevels.map((l) => (
                  <th key={l.id} scope="col">
                    {l.label}
                    <div style={{ fontWeight: 500, fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                      {l.oldBandAndGp.replace('PB-1, ', '').replace('PB-2, ', '').replace('PB-3, ', '').replace('PB-4, ', '')}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: maxCells }, (_, cellIdx) => (
                <tr key={cellIdx}>
                  <th scope="row">Cell {cellIdx + 1}</th>
                  {visibleLevels.map((l) => {
                    const val = l.cells[cellIdx];
                    if (val === undefined) return <td key={l.id}>—</td>;
                    const shown = preview8th ? roundToNearest100(val * factor) : val;
                    return (
                      <td key={l.id} className={preview8th ? 'delta-pos' : undefined}>
                        {formatINR(shown)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
