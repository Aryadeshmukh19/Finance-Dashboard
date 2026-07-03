import { useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { CATS } from '../../lib/constants';
import { fmt } from '../../lib/format';
import Modal from '../ui/Modal';
import { TextInput, SelectInput } from '../ui/Field';
import { Badge } from '../ui/Meters';

export default function Recurring() {
  const { data, updateData } = useFinlo();
  const { profile, recurring } = data;
  const C = profile.currency;
  const [showAdd, setShowAdd] = useState(false);
  const [newRec, setNewRec] = useState({ amount: '', category: 'Housing', note: '', day: 1 });

  function addRecurring() {
    if (!newRec.amount) return;
    updateData((prev) => ({ ...prev, recurring: [...prev.recurring, { ...newRec, id: Date.now(), amount: Number(newRec.amount) }] }));
    setNewRec({ amount: '', category: 'Housing', note: '', day: 1 });
    setShowAdd(false);
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 14, color: 'var(--color-ink-soft)' }}>Auto-added to transactions every month.</div>
        <button className="btn" onClick={() => setShowAdd(true)}>
          + Add Recurring
        </button>
      </div>

      {recurring.length === 0 ? (
        <div className="card empty-state">
          <div className="emoji">↻</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, color: 'var(--color-ink)' }}>No recurring expenses</div>
          <div style={{ fontSize: 13 }}>Add rent, subscriptions, EMIs etc.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {recurring.map((r) => {
            const cat = CATS.find((c) => c.name === r.category) || CATS[8];
            return (
              <div key={r.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: `${cat.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                    {cat.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{r.note || r.category}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                      Every month on day {r.day} · <Badge color={cat.color}>{r.category}</Badge>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontWeight: 700, fontSize: 16, fontFamily: 'var(--font-display)' }}>{fmt(r.amount, C)}</span>
                  <button
                    className="btn-icon-danger"
                    aria-label={`Remove recurring item ${r.note || r.category}`}
                    onClick={() => updateData((prev) => ({ ...prev, recurring: prev.recurring.filter((x) => x.id !== r.id) }))}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
          <div className="card" style={{ background: 'var(--color-accent-soft)', border: '1.5px solid var(--color-accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600 }}>Total Monthly Recurring</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--color-accent-deep)' }}>
              {fmt(recurring.reduce((s, r) => s + r.amount, 0), C)}
            </span>
          </div>
        </div>
      )}

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="Add Recurring Expense">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <TextInput label="Amount" type="number" placeholder="0" value={newRec.amount} onChange={(e) => setNewRec((p) => ({ ...p, amount: e.target.value }))} />
            <SelectInput label="Category" value={newRec.category} onChange={(e) => setNewRec((p) => ({ ...p, category: e.target.value }))}>
              {CATS.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </SelectInput>
            <TextInput label="Label" placeholder="e.g. Rent, Netflix" value={newRec.note} onChange={(e) => setNewRec((p) => ({ ...p, note: e.target.value }))} />
            <TextInput label="Day of month" type="number" min="1" max="28" value={newRec.day} onChange={(e) => setNewRec((p) => ({ ...p, day: Number(e.target.value) }))} />
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn" style={{ flex: 1 }} onClick={addRecurring}>
                Add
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
