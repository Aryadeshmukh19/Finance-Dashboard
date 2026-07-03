import { useMemo, useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { TextInput } from '../ui/Field';
import { fmt } from '../../lib/format';
import { emergencyFundTarget, monthsToBuildEmergencyFund } from '../../lib/calculations';
import { Bar } from '../ui/Meters';

export default function EmergencyFundPlanner() {
  const { data } = useFinlo();
  const C = data.profile.currency;
  const totalExp = data.expenses.reduce((s, e) => s + e.amount, 0);

  const [form, setForm] = useState({
    monthlyExpenses: totalExp || Math.round(data.profile.income * 0.5) || 20000,
    monthsCoverage: 6,
    currentSaved: 0,
    monthlyContribution: Math.max(0, Math.round(data.profile.income * 0.1)),
  });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const target = emergencyFundTarget(form.monthlyExpenses, form.monthsCoverage);
    const monthsToComplete = monthsToBuildEmergencyFund(target, form.currentSaved, form.monthlyContribution);
    const pct = Math.min(100, Math.round((form.currentSaved / target) * 100));
    return { target, monthsToComplete, pct };
  }, [form]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">Your details</div>
        <TextInput label="Average monthly expenses" type="number" value={form.monthlyExpenses} onChange={(e) => up('monthlyExpenses', Number(e.target.value))} />
        <TextInput label="Months of coverage (3–12 typical)" type="number" min="1" max="24" value={form.monthsCoverage} onChange={(e) => up('monthsCoverage', Number(e.target.value))} />
        <TextInput label="Currently saved for emergencies" type="number" value={form.currentSaved} onChange={(e) => up('currentSaved', Number(e.target.value))} />
        <TextInput label="Monthly contribution capacity" type="number" value={form.monthlyContribution} onChange={(e) => up('monthlyContribution', Number(e.target.value))} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, letterSpacing: 0.6, marginBottom: 8 }}>RECOMMENDED EMERGENCY FUND</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, marginBottom: 10 }}>{fmt(result.target, C)}</div>
          <Bar value={form.currentSaved} max={result.target} color="var(--color-accent)" h={8} />
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 8 }}>{result.pct}% funded</div>
        </div>

        <div className="card">
          <div className="section-title">Time to fully fund it</div>
          {Number.isFinite(result.monthsToComplete) ? (
            <>
              <div className="stat-value" style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-accent-deep)' }}>
                {result.monthsToComplete === 0 ? 'Already funded 🎉' : `${result.monthsToComplete} month${result.monthsToComplete === 1 ? '' : 's'}`}
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 6 }}>
                At {fmt(form.monthlyContribution, C)}/month.
              </div>
            </>
          ) : (
            <div className="alert warning" style={{ marginBottom: 0 }}>
              Set a monthly contribution above 0 to see a timeline.
            </div>
          )}
        </div>

        <div className="alert info" style={{ marginBottom: 0 }}>
          💡 Emergency funds should stay in liquid, low-risk instruments (savings account, liquid funds) — not invested for growth. This planner is separate from your other investment goals on purpose.
        </div>
      </div>
    </div>
  );
}
