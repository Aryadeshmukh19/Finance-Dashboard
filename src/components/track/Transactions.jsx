import { useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { CATS } from '../../lib/constants';
import { fmt, today } from '../../lib/format';
import Modal from '../ui/Modal';
import { TextInput, SelectInput } from '../ui/Field';
import { Badge } from '../ui/Meters';

export default function Transactions() {
  const { data, updateData } = useFinlo();
  const { profile, expenses } = data;
  const C = profile.currency;
  const [showAdd, setShowAdd] = useState(false);
  const [newExp, setNewExp] = useState({ amount: '', category: 'Food', note: '', date: today() });

  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const catTotals = CATS.map((c) => ({
    ...c,
    total: expenses.filter((e) => e.category === c.name).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0);

  function addExpense() {
    if (!newExp.amount) return;
    updateData((prev) => ({ ...prev, expenses: [...prev.expenses, { ...newExp, id: Date.now(), amount: Number(newExp.amount) }] }));
    setNewExp({ amount: '', category: 'Food', note: '', date: today() });
    setShowAdd(false);
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 14, color: 'var(--color-ink-soft)' }}>
          Total: <strong style={{ color: 'var(--color-ink)' }}>{fmt(totalExp, C)}</strong>
        </div>
        <button className="btn" onClick={() => setShowAdd(true)}>
          + Add Transaction
        </button>
      </div>

      {catTotals.length > 0 && (
        <div className="grid-3" style={{ marginBottom: 20 }}>
          {catTotals.map((c) => (
            <div key={c.name} className="card" style={{ padding: '12px 14px', borderLeft: `3px solid ${c.color}` }}>
              <div style={{ fontSize: 17, marginBottom: 2 }}>{c.icon}</div>
              <div style={{ fontSize: 11, color: 'var(--color-ink-soft)' }}>{c.name}</div>
              <div style={{ fontWeight: 700, color: c.color, fontSize: 16, fontFamily: 'var(--font-display)' }}>{fmt(c.total, C)}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="section-title">All Transactions</div>
        {expenses.length === 0 ? (
          <div className="empty-state">No transactions yet. Hit "+ Add Transaction" to get started!</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...expenses].reverse().map((exp) => {
              const cat = CATS.find((c) => c.name === exp.category) || CATS[8];
              return (
                <div key={exp.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--color-surface-sunk)', borderRadius: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                      {cat.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{exp.note || exp.category}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>
                        {exp.date} · <Badge color={cat.color}>{exp.category}</Badge>
                        {exp.recurring && (
                          <span style={{ marginLeft: 4 }}>
                            <Badge color="#f97316">↻ auto</Badge>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--color-danger)' }}>−{fmt(exp.amount, C)}</span>
                    <button
                      className="btn-icon-danger"
                      aria-label={`Delete transaction ${exp.note || exp.category}`}
                      onClick={() => updateData((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== exp.id) }))}
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="Add Transaction">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <TextInput label="Amount" type="number" placeholder="0" value={newExp.amount} onChange={(e) => setNewExp((p) => ({ ...p, amount: e.target.value }))} />
            <SelectInput label="Category" value={newExp.category} onChange={(e) => setNewExp((p) => ({ ...p, category: e.target.value }))}>
              {CATS.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </SelectInput>
            <TextInput label="Note" placeholder="e.g. Dinner with friends" value={newExp.note} onChange={(e) => setNewExp((p) => ({ ...p, note: e.target.value }))} />
            <TextInput label="Date" type="date" value={newExp.date} onChange={(e) => setNewExp((p) => ({ ...p, date: e.target.value }))} />
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn" style={{ flex: 1 }} onClick={addExpense}>
                Add Transaction
              </button>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
