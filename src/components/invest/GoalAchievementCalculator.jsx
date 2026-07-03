import { useMemo, useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { TextInput } from '../ui/Field';
import { fmt } from '../../lib/format';
import { monthsToReachGoal, sipRequiredForGoal, goalConfidence } from '../../lib/calculations';
import { ASSUMED_CAGR_BAND } from '../../lib/constants';

export default function GoalAchievementCalculator() {
  const { data } = useFinlo();
  const C = data.profile.currency;
  const appetite = data.riskProfile?.appetite || 'Moderate';
  const band = ASSUMED_CAGR_BAND[appetite];

  const [form, setForm] = useState({ target: 10000000, current: 1000000, monthlySip: 25000, rate: band.mid, targetYears: 15 });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const timeline = monthsToReachGoal(form.target, form.current, form.monthlySip, form.rate);
    const sipForFixedHorizon = sipRequiredForGoal(form.target, form.current, form.rate, form.targetYears);
    const additionalSipNeeded = Math.max(0, sipForFixedHorizon - form.monthlySip);
    const requiredRateForCurrentPlan = form.rate; // shown rate is the one used; confidence read against risk band
    const confidence = goalConfidence(requiredRateForCurrentPlan, band);
    return { timeline, sipForFixedHorizon, additionalSipNeeded, confidence };
  }, [form, band]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">Goal inputs</div>
        <TextInput label="Target amount" type="number" value={form.target} onChange={(e) => up('target', Number(e.target.value))} />
        <TextInput label="Current savings" type="number" value={form.current} onChange={(e) => up('current', Number(e.target.value))} />
        <TextInput label="Monthly SIP" type="number" value={form.monthlySip} onChange={(e) => up('monthlySip', Number(e.target.value))} />
        <div className="grid-3" style={{ gap: 12 }}>
          <TextInput label="Expected CAGR %" type="number" step="0.5" value={form.rate} onChange={(e) => up('rate', Number(e.target.value))} />
          <TextInput label="Desired horizon (yrs)" type="number" value={form.targetYears} onChange={(e) => up('targetYears', Number(e.target.value))} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, letterSpacing: 0.6, marginBottom: 8 }}>
            YEARS NEEDED AT YOUR CURRENT SIP
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>
            {result.timeline.reached ? `${result.timeline.years} years` : '50+ years'}
          </div>
          {!result.timeline.reached && (
            <div style={{ fontSize: 12, color: '#fca5a5', marginTop: 6 }}>Not reachable within 50 years at this SIP and rate.</div>
          )}
        </div>

        <div className="card">
          <div className="section-title">SIP needed to hit your {form.targetYears}-year horizon</div>
          <div className="stat-value" style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-accent-deep)' }}>{fmt(result.sipForFixedHorizon, C)}/mo</div>
          {result.additionalSipNeeded > 0 ? (
            <div style={{ fontSize: 12, color: 'var(--color-warning)', marginTop: 6 }}>
              That's <strong>{fmt(result.additionalSipNeeded, C)} more/month</strong> than your current SIP.
            </div>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--color-success)', marginTop: 6 }}>Your current SIP already covers this horizon. 🎉</div>
          )}
        </div>

        <div className={`alert ${result.confidence.level}`} style={{ marginBottom: 0 }}>
          {result.confidence.label} — based on comparing your assumed {form.rate}% return against the {appetite} risk band ({band.low}–{band.high}%).
          This is a simplified estimate, not a probability from market simulation.
        </div>
      </div>
    </div>
  );
}
