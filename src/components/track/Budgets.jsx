import { useFinlo } from '../../lib/FinloContext';
import { CATS } from '../../lib/constants';
import { fmt } from '../../lib/format';
import { Bar } from '../ui/Meters';

export default function Budgets() {
  const { data, updateData } = useFinlo();
  const { profile, expenses, budgets } = data;
  const C = profile.currency;
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const balance = profile.income - totalExp;

  return (
    <div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="section-title">Monthly Income</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <label htmlFor="monthly-income" className="sr-only">
            Monthly income
          </label>
          <input
            id="monthly-income"
            className="input"
            style={{ maxWidth: 200 }}
            type="number"
            value={profile.income}
            onChange={(e) => updateData((prev) => ({ ...prev, profile: { ...prev.profile, income: Number(e.target.value) } }))}
          />
          <span style={{ fontSize: 14, color: 'var(--color-ink-soft)' }}>
            Remaining: <strong style={{ color: balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{fmt(balance, C)}</strong>
          </span>
        </div>
      </div>

      <div className="card">
        <div className="section-title">Budget Limits per Category</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {CATS.map((cat) => {
            const spent = expenses.filter((e) => e.category === cat.name).reduce((s, e) => s + e.amount, 0);
            const budget = budgets[cat.name] || 0;
            const over = budget > 0 && spent > budget;
            const inputId = `budget-${cat.name}`;
            return (
              <div key={cat.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {cat.icon} {cat.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {over && (
                      <span className="badge" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
                        ⚠️ Over!
                      </span>
                    )}
                    <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>Spent {fmt(spent, C)}</span>
                    <label htmlFor={inputId} className="sr-only">
                      Budget limit for {cat.name}
                    </label>
                    <input
                      id={inputId}
                      className="input"
                      style={{ width: 110, padding: '5px 10px', fontSize: 13 }}
                      type="number"
                      value={budget || ''}
                      placeholder="Set limit"
                      onChange={(e) => updateData((prev) => ({ ...prev, budgets: { ...prev.budgets, [cat.name]: Number(e.target.value) } }))}
                    />
                  </div>
                </div>
                <Bar value={spent} max={budget || spent || 1} color={over ? 'var(--color-danger)' : cat.color} h={6} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
