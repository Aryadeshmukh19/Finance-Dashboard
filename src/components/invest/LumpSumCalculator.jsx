import { useMemo, useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { TextInput } from '../ui/Field';
import { fmt } from '../../lib/format';
import { lumpSumFutureValue, inflationAdjust, estimateTax } from '../../lib/calculations';
import { ASSUMED_CAGR_BAND } from '../../lib/constants';

export default function LumpSumCalculator() {
  const { data } = useFinlo();
  const C = data.profile.currency;
  const band = ASSUMED_CAGR_BAND[data.riskProfile?.appetite || 'Moderate'];

  const [form, setForm] = useState({ principal: 200000, rate: band.mid, years: 10, inflation: 6 });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const fv = lumpSumFutureValue(form.principal, form.rate, form.years);
    const real = inflationAdjust(fv, form.inflation, form.years);
    const tax = estimateTax(fv, form.principal);
    return { fv, real, tax, postTax: fv - tax };
  }, [form]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">Lump sum inputs</div>
        <TextInput label="Investment amount" type="number" value={form.principal} onChange={(e) => up('principal', Number(e.target.value))} />
        <TextInput label="Expected annual return %" type="number" step="0.5" value={form.rate} onChange={(e) => up('rate', Number(e.target.value))} />
        <TextInput label="Years" type="number" value={form.years} onChange={(e) => up('years', Number(e.target.value))} />
        <TextInput label="Assumed inflation %" type="number" step="0.5" value={form.inflation} onChange={(e) => up('inflation', Number(e.target.value))} />
        <div className="alert info" style={{ marginTop: 4, marginBottom: 0 }}>
          Default rate uses the mid-point of your <strong>{data.riskProfile?.appetite || 'Moderate'}</strong> band ({band.low}–{band.high}%).
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, letterSpacing: 0.6, marginBottom: 8 }}>FUTURE VALUE</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{fmt(result.fv, C)}</div>
        </div>
        <div className="card">
          <div className="section-title">Inflation-adjusted value (today's money)</div>
          <div className="stat-value" style={{ fontSize: 22, fontWeight: 700 }}>{fmt(result.real, C)}</div>
        </div>
        <div className="card">
          <div className="section-title">Estimated tax on gains</div>
          <div className="stat-value" style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-danger)' }}>−{fmt(result.tax, C)}</div>
          <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 6 }}>
            Post-tax estimate: <strong>{fmt(result.postTax, C)}</strong>. Simplified flat-rate estimate — not tax advice; actual tax depends on asset
            class, holding period, and your jurisdiction's current rules.
          </div>
        </div>
      </div>
    </div>
  );
}
