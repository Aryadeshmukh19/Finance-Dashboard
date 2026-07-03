import { useMemo, useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { TextInput } from '../ui/Field';
import { fmt } from '../../lib/format';
import { retirementCorpusNeeded, retirementMonthlyIncome, sipRequiredForGoal } from '../../lib/calculations';
import { ASSUMED_CAGR_BAND } from '../../lib/constants';

export default function RetirementPlanner() {
  const { data } = useFinlo();
  const C = data.profile.currency;
  const band = ASSUMED_CAGR_BAND[data.riskProfile?.appetite || 'Moderate'];

  const [form, setForm] = useState({
    currentAge: 30,
    retirementAge: 60,
    currentMonthlyExpenses: Math.max(20000, Math.round(data.profile.income * 0.5) || 30000),
    inflation: 6,
    currentInvestments: 0,
    withdrawalRate: 4,
    expectedReturn: band.mid,
  });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    const yearsToRetirement = Math.max(1, form.retirementAge - form.currentAge);
    const corpus = retirementCorpusNeeded(form.currentMonthlyExpenses, form.inflation, yearsToRetirement, form.withdrawalRate);
    const monthlyIncome = retirementMonthlyIncome(corpus, form.withdrawalRate);
    const sipNeeded = sipRequiredForGoal(corpus, form.currentInvestments, form.expectedReturn, yearsToRetirement);
    return { yearsToRetirement, corpus, monthlyIncome, sipNeeded };
  }, [form]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="section-title">Your details</div>
        <div className="grid-3" style={{ gap: 12 }}>
          <TextInput label="Current age" type="number" value={form.currentAge} onChange={(e) => up('currentAge', Number(e.target.value))} />
          <TextInput label="Retirement age" type="number" value={form.retirementAge} onChange={(e) => up('retirementAge', Number(e.target.value))} />
          <TextInput label="Withdrawal rate %" type="number" step="0.5" value={form.withdrawalRate} onChange={(e) => up('withdrawalRate', Number(e.target.value))} />
        </div>
        <TextInput
          label="Current monthly expenses"
          type="number"
          value={form.currentMonthlyExpenses}
          onChange={(e) => up('currentMonthlyExpenses', Number(e.target.value))}
        />
        <div className="grid-3" style={{ gap: 12 }}>
          <TextInput label="Inflation % / yr" type="number" step="0.5" value={form.inflation} onChange={(e) => up('inflation', Number(e.target.value))} />
          <TextInput label="Current investments" type="number" value={form.currentInvestments} onChange={(e) => up('currentInvestments', Number(e.target.value))} />
          <TextInput label="Expected return %" type="number" step="0.5" value={form.expectedReturn} onChange={(e) => up('expectedReturn', Number(e.target.value))} />
        </div>
        <div className="alert info" style={{ marginTop: 4 }}>
          Assumed return based on your <strong>{data.riskProfile?.appetite || 'Moderate'}</strong> risk profile ({band.low}–{band.high}% band). Adjust it above to test other scenarios.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
          <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, letterSpacing: 0.6, marginBottom: 8 }}>RETIREMENT CORPUS NEEDED</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, marginBottom: 6 }}>{fmt(result.corpus, C)}</div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            in {result.yearsToRetirement} years, adjusted for {form.inflation}% inflation
          </div>
        </div>

        <div className="card">
          <div className="section-title">Monthly SIP needed</div>
          <div className="stat-value" style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-accent-deep)' }}>{fmt(result.sipNeeded, C)}/mo</div>
          <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 6 }}>
            To reach your corpus by age {form.retirementAge}, assuming {form.expectedReturn}% annual returns on both your current investments and this SIP.
          </div>
        </div>

        <div className="card">
          <div className="section-title">Expected monthly income in retirement</div>
          <div className="stat-value" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-success)' }}>{fmt(result.monthlyIncome, C)}/mo</div>
          <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 6 }}>
            At a {form.withdrawalRate}% sustainable withdrawal rate on the corpus above.
          </div>
        </div>

        <div className="alert warning" style={{ marginBottom: 0 }}>
          ⚠️ This is a planning estimate, not a guarantee. Actual returns, inflation, and expenses will vary — revisit this plan periodically.
        </div>
      </div>
    </div>
  );
}
