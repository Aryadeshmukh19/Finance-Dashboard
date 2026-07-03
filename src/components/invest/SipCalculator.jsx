import { useMemo, useState } from 'react';
import { BarChart, Bar as RBar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useFinlo } from '../../lib/FinloContext';
import { TextInput } from '../ui/Field';
import { fmt, fmtCompact } from '../../lib/format';
import { sipFutureValue, sipInvested } from '../../lib/calculations';
import { ASSUMED_CAGR_BAND } from '../../lib/constants';

export default function SipCalculator() {
  const { data } = useFinlo();
  const C = data.profile.currency;
  const band = ASSUMED_CAGR_BAND[data.riskProfile?.appetite || 'Moderate'];

  const [form, setForm] = useState({ monthly: 10000, rate: band.mid, years: 15 });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const invested = sipInvested(form.monthly, form.years);
    const fv = sipFutureValue(form.monthly, form.rate, form.years);
    const gains = fv - invested;
    const yearly = Array.from({ length: form.years }, (_, i) => {
      const y = i + 1;
      return {
        year: `Y${y}`,
        Invested: Math.round(sipInvested(form.monthly, y)),
        Value: Math.round(sipFutureValue(form.monthly, form.rate, y)),
      };
    });
    return { invested, fv, gains, yearly };
  }, [form]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">SIP inputs</div>
        <TextInput label="Monthly investment" type="number" value={form.monthly} onChange={(e) => up('monthly', Number(e.target.value))} />
        <TextInput label="Expected CAGR %" type="number" step="0.5" value={form.rate} onChange={(e) => up('rate', Number(e.target.value))} />
        <TextInput label="Investment period (years)" type="number" value={form.years} onChange={(e) => up('years', Number(e.target.value))} />
        <div className="alert info" style={{ marginTop: 4, marginBottom: 0 }}>
          Defaulted to the mid-point of your <strong>{data.riskProfile?.appetite || 'Moderate'}</strong> return band ({band.low}–{band.high}%) —
          adjust freely to test scenarios.
        </div>

        <div className="section-title" style={{ marginTop: 20 }}>Growth over time</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={result.yearly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="year" tick={{ fontSize: 10 }} interval={Math.ceil(form.years / 8)} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => fmtCompact(v)} />
            <Tooltip formatter={(v) => fmt(v, C)} />
            <RBar dataKey="Invested" stackId="a" fill="#94a3b8" radius={[0, 0, 0, 0]} />
            <RBar dataKey="Value" stackId="b" fill="#4ecdc4" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, letterSpacing: 0.6, marginBottom: 8 }}>PROJECTED FUTURE VALUE</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>{fmt(result.fv, C)}</div>
        </div>
        <div className="card">
          <div className="section-title">Total invested</div>
          <div className="stat-value" style={{ fontSize: 22, fontWeight: 700 }}>{fmt(result.invested, C)}</div>
        </div>
        <div className="card">
          <div className="section-title">Estimated gains</div>
          <div className="stat-value" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-success)' }}>{fmt(result.gains, C)}</div>
        </div>
        <div className="alert warning" style={{ marginBottom: 0 }}>
          ⚠️ Projection based on a constant assumed rate — actual markets are volatile year to year. Historical CAGR and live fund data will replace
          this assumption once connected (see Invest → data source note).
        </div>
      </div>
    </div>
  );
}
