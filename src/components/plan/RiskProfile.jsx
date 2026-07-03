import { useFinlo } from '../../lib/FinloContext';
import { SelectInput } from '../ui/Field';
import { RISK_APPETITE, EXPERIENCE_LEVELS, INVESTMENT_PREFERENCE, ASSUMED_CAGR_BAND } from '../../lib/constants';

export default function RiskProfile() {
  const { data, updateData } = useFinlo();
  const rp = data.riskProfile || { appetite: 'Moderate', experience: 'Beginner', preference: 'Balanced' };
  const band = ASSUMED_CAGR_BAND[rp.appetite];

  const set = (k, v) => updateData((prev) => ({ ...prev, riskProfile: { ...(prev.riskProfile || rp), [k]: v } }));

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">Your risk profile</div>
        <SelectInput label="Risk appetite" value={rp.appetite} onChange={(e) => set('appetite', e.target.value)}>
          {RISK_APPETITE.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </SelectInput>
        <SelectInput label="Investment experience" value={rp.experience} onChange={(e) => set('experience', e.target.value)}>
          {EXPERIENCE_LEVELS.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </SelectInput>
        <SelectInput label="Investment preference" value={rp.preference} onChange={(e) => set('preference', e.target.value)}>
          {INVESTMENT_PREFERENCE.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </SelectInput>
      </div>

      <div className="card">
        <div className="section-title">What this changes</div>
        <p style={{ fontSize: 13, color: 'var(--color-ink-soft)', lineHeight: 1.6 }}>
          Your risk appetite sets the assumed long-run return band used across the Retirement Planner, Goal Achievement Calculator, and SIP/Lump Sum
          calculators — until live fund/market data is connected (see Invest layer notes), this is the estimate all projections are built on.
        </p>
        <div className="alert info" style={{ marginTop: 12, marginBottom: 0 }}>
          <div>
            <strong>{rp.appetite}</strong> assumes roughly <strong>{band.low}–{band.high}%</strong> annual returns (mid-case {band.mid}%). This is a
            planning assumption, not a promised or historical return.
          </div>
        </div>
      </div>
    </div>
  );
}
