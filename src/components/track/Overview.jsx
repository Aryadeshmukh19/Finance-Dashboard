import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useFinlo } from '../../lib/FinloContext';
import { CATS, PERSONALITIES } from '../../lib/constants';
import { fmt } from '../../lib/format';
import { Bar } from '../ui/Meters';
import { generateInsights } from '../../lib/insights';
import { financialHealthScore, emergencyFundTarget } from '../../lib/calculations';

export default function Overview() {
  const { data } = useFinlo();
  const { profile, expenses, goals, budgets } = data;
  const C = profile.currency;

  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const balance = profile.income - totalExp;
  const savRate = profile.income > 0 ? Math.round((balance / profile.income) * 100) : 0;
  const catTotals = CATS.map((c) => ({
    ...c,
    total: expenses.filter((e) => e.category === c.name).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0);
  const topCat = [...catTotals].sort((a, b) => b.total - a.total)[0];
  const personality = topCat
    ? PERSONALITIES.find((p) => p.key === topCat.name.toLowerCase()) || {
        label: 'The Saver',
        emoji: '💰',
        desc: 'You keep a tight grip on spending!',
      }
    : null;

  const alerts = CATS.map((c) => {
    const budget = budgets[c.name];
    if (!budget) return null;
    const spent = expenses.filter((e) => e.category === c.name).reduce((s, e) => s + e.amount, 0);
    const pct = spent / budget;
    if (pct >= 1) return { msg: `Over budget on ${c.icon} ${c.name} (${fmt(spent, C)} / ${fmt(budget, C)})`, level: 'danger' };
    if (pct >= 0.8) return { msg: `80% of ${c.icon} ${c.name} budget used`, level: 'warning' };
    return null;
  }).filter(Boolean);

  const insights = generateInsights({
    profile,
    riskProfile: data.riskProfile,
    expenses,
    budgets,
    goals,
    savRate,
  });

  const emergencyGoal = goals.find((g) => g.type === 'emergency');
  const emergencyTarget = emergencyGoal ? emergencyGoal.target : emergencyFundTarget(totalExp || profile.income * 0.5);
  const emergencyMonthsCovered = totalExp > 0 ? (emergencyGoal ? emergencyGoal.saved : 0) / totalExp : 0;
  const budgetOverages = alerts.filter((a) => a.level === 'danger').length;
  const goalsOnTrackPct = goals.length ? (goals.filter((g) => g.saved >= g.target * 0.5).length / goals.length) * 100 : 0;
  const healthScore = financialHealthScore({ savingsRatePct: savRate, emergencyMonthsCovered, budgetOverages, goalsOnTrackPct });

  return (
    <div>
      {alerts.map((a, i) => (
        <div key={i} className={`alert ${a.level}`}>
          {a.level === 'danger' ? '🔴' : '🟡'} {a.msg}
        </div>
      ))}

      <div className="card" style={{ marginBottom: 22, background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', border: 'none' }}>
        <div className="section-title" style={{ color: 'var(--color-accent)', marginBottom: 4 }}>AI INSIGHTS</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {insights.slice(0, 3).map((ins, i) => (
            <div key={i} style={{ fontSize: 13, color: '#e2e8f0', display: 'flex', gap: 8 }}>
              <span aria-hidden="true">{ins.level === 'danger' ? '🔴' : ins.level === 'warning' ? '🟡' : ins.level === 'success' ? '✅' : '💡'}</span>
              <span>{ins.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-4">
        {[
          { label: 'Monthly Income', val: fmt(profile.income, C), icon: '💰', accent: 'var(--color-ink)' },
          { label: 'Total Spent', val: fmt(totalExp, C), icon: '📤', accent: 'var(--color-danger)' },
          { label: 'Balance Left', val: fmt(balance, C), icon: '🏦', accent: balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' },
          { label: 'Health Score', val: `${healthScore}/100`, icon: '🩺', accent: 'var(--color-accent)' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ borderTop: `3px solid ${s.accent}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--color-ink-soft)', fontWeight: 500 }}>{s.label}</span>
              <span style={{ fontSize: 20 }} aria-hidden="true">{s.icon}</span>
            </div>
            <div className="stat-value" style={{ fontSize: 22, fontWeight: 700, color: s.accent }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-title">Spending Breakdown</div>
          {catTotals.length === 0 ? (
            <div className="empty-state">No expenses yet — add your first one!</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={catTotals} dataKey="total" nameKey="name" cx="50%" cy="50%" outerRadius={72} innerRadius={40}>
                    {catTotals.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v, C)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {catTotals.map((c) => (
                  <span key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-ink-soft)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color, display: 'inline-block' }} />
                    {c.icon} {c.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {personality ? (
            <div className="card" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a4a)', color: '#fff', flex: 1, border: 'none' }}>
              <div style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 600, marginBottom: 8, letterSpacing: 0.6 }}>
                YOUR SPENDING PERSONALITY
              </div>
              <div style={{ fontSize: 40, marginBottom: 6 }}>{personality.emoji}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 4 }}>{personality.label}</div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 8 }}>{personality.desc}</div>
              <div style={{ fontSize: 12, color: 'var(--color-accent)' }}>
                Top: {topCat.icon} {topCat.name} — {fmt(topCat.total, C)}
              </div>
            </div>
          ) : (
            <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
              <div className="empty-state" style={{ padding: 0 }}>
                <div className="emoji">💡</div>
                Add expenses to discover your spending personality!
              </div>
            </div>
          )}
          <div className="card" style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', marginBottom: 10, letterSpacing: 0.4 }}>50/30/20 RULE</div>
            {[
              { l: 'Needs 50%', v: Math.round(profile.income * 0.5), c: 'var(--color-accent)' },
              { l: 'Wants 30%', v: Math.round(profile.income * 0.3), c: '#ffd93d' },
              { l: 'Savings 20%', v: Math.round(profile.income * 0.2), c: 'var(--color-success)' },
            ].map((r) => (
              <div key={r.l} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ color: 'var(--color-ink-soft)' }}>{r.l}</span>
                  <strong>{fmt(r.v, C)}</strong>
                </div>
                <Bar value={r.v} max={profile.income} color={r.c} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
