import { useState } from 'react';
import { useFinlo } from '../../lib/FinloContext';
import { GOAL_TYPES } from '../../lib/constants';
import { fmt, monthsUntil } from '../../lib/format';
import Modal from '../ui/Modal';
import { TextInput, SelectInput } from '../ui/Field';
import { ProgressRing, Bar } from '../ui/Meters';

const PALETTE = ['#1a535c', '#4ecdc4', '#ff6b6b', '#ffd93d', '#6bcb77', '#a855f7', '#f97316', '#3b82f6', '#94a3b8'];

export default function Goals() {
  const { data, updateData } = useFinlo();
  const { profile, goals } = data;
  const C = profile.currency;
  const [showAdd, setShowAdd] = useState(false);
  const [fundInputs, setFundInputs] = useState({});
  const [newGoal, setNewGoal] = useState({ type: 'wealth', name: '', target: '', saved: '', deadline: '' });

  function addGoal() {
    if (!newGoal.target) return;
    const goalTypeMeta = GOAL_TYPES.find((g) => g.key === newGoal.type);
    const name = newGoal.name.trim() || goalTypeMeta.label;
    updateData((prev) => ({
      ...prev,
      goals: [
        ...prev.goals,
        {
          id: Date.now(),
          type: newGoal.type,
          name,
          icon: goalTypeMeta.icon,
          target: Number(newGoal.target),
          saved: Number(newGoal.saved || 0),
          deadline: newGoal.deadline,
          color: PALETTE[prev.goals.length % PALETTE.length],
        },
      ],
    }));
    setNewGoal({ type: 'wealth', name: '', target: '', saved: '', deadline: '' });
    setShowAdd(false);
  }

  function addFunds(goalId) {
    const amount = Number(fundInputs[goalId]);
    if (!amount) return;
    updateData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, saved: Math.min(g.saved + amount, g.target) } : g)),
    }));
    setFundInputs((p) => ({ ...p, [goalId]: '' }));
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button className="btn" onClick={() => setShowAdd(true)}>
          + New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="card empty-state">
          <div className="emoji">🎯</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, color: 'var(--color-ink)' }}>No goals yet</div>
          <div style={{ fontSize: 13 }}>Set your first goal — retirement, a house, tax saving, anything.</div>
        </div>
      ) : (
        <div className="grid-2">
          {goals.map((goal) => {
            const pct = Math.round((goal.saved / goal.target) * 100);
            const rem = goal.target - goal.saved;
            const months = monthsUntil(goal.deadline);
            const monthlyNeeded = months && months > 0 ? Math.ceil(rem / months) : null;
            return (
              <div key={goal.id} className="card" style={{ position: 'relative' }}>
                <button
                  className="btn-icon-danger"
                  style={{ position: 'absolute', top: 16, right: 16 }}
                  aria-label={`Delete goal ${goal.name}`}
                  onClick={() => updateData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goal.id) }))}
                >
                  ×
                </button>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
                    <ProgressRing value={goal.saved} max={goal.target} color={goal.color} />
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: goal.color }}>
                      {pct}%
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 22, marginBottom: 2 }}>{goal.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: 16, fontFamily: 'var(--font-display)' }}>{goal.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Target: {fmt(goal.target, C)}</div>
                  </div>
                </div>
                <Bar value={goal.saved} max={goal.target} color={goal.color} h={8} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 8 }}>
                  <span style={{ color: goal.color, fontWeight: 600 }}>{fmt(goal.saved, C)} saved</span>
                  <span style={{ color: 'var(--color-muted)' }}>{fmt(rem, C)} left</span>
                </div>
                {goal.deadline && (
                  <div style={{ marginTop: 8, background: 'var(--color-surface-sunk)', borderRadius: 10, padding: '8px 12px', fontSize: 12 }}>
                    📅 Deadline: <strong>{goal.deadline}</strong>
                    {months !== null && <span style={{ color: 'var(--color-ink-soft)' }}> · {months} months left</span>}
                    {monthlyNeeded && <div style={{ color: 'var(--color-accent)', fontWeight: 600, marginTop: 2 }}>Save {fmt(monthlyNeeded, C)}/month to reach this</div>}
                  </div>
                )}
                {pct >= 100 && (
                  <div className="alert success" style={{ marginTop: 8, marginBottom: 0 }}>
                    🎉 Goal achieved!
                  </div>
                )}
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <label htmlFor={`fund-${goal.id}`} className="sr-only">
                    Add funds to {goal.name}
                  </label>
                  <input
                    id={`fund-${goal.id}`}
                    className="input"
                    style={{ flex: 1 }}
                    type="number"
                    placeholder="Add funds…"
                    value={fundInputs[goal.id] || ''}
                    onChange={(e) => setFundInputs((p) => ({ ...p, [goal.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && addFunds(goal.id)}
                  />
                  <button className="btn" onClick={() => addFunds(goal.id)}>
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="New Goal">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <SelectInput label="Goal type" value={newGoal.type} onChange={(e) => setNewGoal((p) => ({ ...p, type: e.target.value }))}>
              {GOAL_TYPES.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.icon} {g.label}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Custom name (optional)"
              placeholder="e.g. Down payment for Pune flat"
              value={newGoal.name}
              onChange={(e) => setNewGoal((p) => ({ ...p, name: e.target.value }))}
            />
            <TextInput label="Target amount" type="number" placeholder="0" value={newGoal.target} onChange={(e) => setNewGoal((p) => ({ ...p, target: e.target.value }))} />
            <TextInput label="Already saved" type="number" placeholder="0" value={newGoal.saved} onChange={(e) => setNewGoal((p) => ({ ...p, saved: e.target.value }))} />
            <TextInput label="Deadline (optional)" type="date" value={newGoal.deadline} onChange={(e) => setNewGoal((p) => ({ ...p, deadline: e.target.value }))} />
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn" style={{ flex: 1 }} onClick={addGoal}>
                Create Goal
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
