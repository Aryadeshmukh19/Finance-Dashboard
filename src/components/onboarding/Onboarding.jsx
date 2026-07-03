import { useState } from 'react';
import { fmt } from '../../lib/format';
import { CURRENCIES, RISK_APPETITE, EXPERIENCE_LEVELS, INVESTMENT_PREFERENCE } from '../../lib/constants';
import { TextInput, SelectInput } from '../ui/Field';

const STEPS = ['Name', 'Income', 'Risk profile'];

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', income: '', currency: 'INR' });
  const [risk, setRisk] = useState({ appetite: 'Moderate', experience: 'Beginner', preference: 'Balanced' });
  const up = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const upRisk = (k, v) => setRisk((p) => ({ ...p, [k]: v }));

  const finish = () => {
    onDone({ profile: { ...form, income: Number(form.income) }, riskProfile: risk });
  };

  return (
    <div className="onboarding-shell">
      <div className="onboarding-card">
        {step === 0 && (
          <>
            <div className="onboarding-title">Welcome to Finlo 👋</div>
            <div className="onboarding-sub">Your AI-assisted investment planning companion. Let's get you set up.</div>
            <TextInput
              label="Your name"
              placeholder="e.g. Arjun"
              value={form.name}
              onChange={(e) => up('name', e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && form.name.trim() && setStep(1)}
            />
            <button className="btn" style={{ marginTop: 4 }} disabled={!form.name.trim()} onClick={() => setStep(1)}>
              Continue →
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <div className="onboarding-title">Hi {form.name}! 💰</div>
            <div className="onboarding-sub">Tell us your monthly income to build your plan.</div>
            <SelectInput label="Currency" value={form.currency} onChange={(e) => up('currency', e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.label}
                </option>
              ))}
            </SelectInput>
            <TextInput
              label="Monthly income"
              type="number"
              placeholder="e.g. 75000"
              value={form.income}
              onChange={(e) => up('income', e.target.value)}
              autoFocus
            />
            {form.income > 0 && (
              <div className="alert info" style={{ marginTop: 4 }}>
                <div>
                  <strong>50/30/20 plan:</strong>
                  <br />
                  Needs {fmt(form.income * 0.5, form.currency)} · Wants {fmt(form.income * 0.3, form.currency)} ·
                  Savings {fmt(form.income * 0.2, form.currency)}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setStep(0)}>
                ← Back
              </button>
              <button className="btn" style={{ flex: 2 }} disabled={!form.income} onClick={() => setStep(2)}>
                Continue →
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="onboarding-title">Your risk profile ⚖</div>
            <div className="onboarding-sub">
              This shapes every recommendation you'll see — it's not a one-time quiz, you can revisit it anytime in Plan → Risk Profile.
            </div>
            <SelectInput label="Risk appetite" value={risk.appetite} onChange={(e) => upRisk('appetite', e.target.value)}>
              {RISK_APPETITE.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </SelectInput>
            <SelectInput label="Investment experience" value={risk.experience} onChange={(e) => upRisk('experience', e.target.value)}>
              {EXPERIENCE_LEVELS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </SelectInput>
            <SelectInput label="Investment preference" value={risk.preference} onChange={(e) => upRisk('preference', e.target.value)}>
              {INVESTMENT_PREFERENCE.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </SelectInput>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)}>
                ← Back
              </button>
              <button className="btn" style={{ flex: 2 }} onClick={finish}>
                Start Tracking 🚀
              </button>
            </div>
          </>
        )}

        <div className="onboarding-dots">
          {STEPS.map((_, i) => (
            <div key={i} className={`onboarding-dot ${i === step ? 'active' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
