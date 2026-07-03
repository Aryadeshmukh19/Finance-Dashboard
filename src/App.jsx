import { useState } from 'react';
import { useFinlo } from './lib/FinloContext';
import Onboarding from './components/onboarding/Onboarding';
import Sidebar from './components/layout/Sidebar';
import Modal from './components/ui/Modal';
import { TextInput, SelectInput } from './components/ui/Field';
import { CURRENCIES, LAYERS } from './lib/constants';
import { monthLabel } from './lib/format';

import Overview from './components/track/Overview';
import Transactions from './components/track/Transactions';
import Budgets from './components/track/Budgets';
import Recurring from './components/track/Recurring';

import Goals from './components/plan/Goals';
import RetirementPlanner from './components/plan/RetirementPlanner';
import EmergencyFundPlanner from './components/plan/EmergencyFundPlanner';
import RiskProfile from './components/plan/RiskProfile';

import SipCalculator from './components/invest/SipCalculator';
import LumpSumCalculator from './components/invest/LumpSumCalculator';
import GoalAchievementCalculator from './components/invest/GoalAchievementCalculator';

const SCREENS = {
  overview: Overview,
  expenses: Transactions,
  budget: Budgets,
  recurring: Recurring,
  goals: Goals,
  retirement: RetirementPlanner,
  emergency: EmergencyFundPlanner,
  risk: RiskProfile,
  sip: SipCalculator,
  lumpsum: LumpSumCalculator,
  goalcalc: GoalAchievementCalculator,
};

export default function App() {
  const { data, updateData, resetAll } = useFinlo();
  const [layer, setLayer] = useState('track');
  const [tab, setTab] = useState('overview');
  const [showSettings, setShowSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({});

  if (!data.profile) {
    return (
      <Onboarding
        onDone={({ profile, riskProfile }) => updateData((prev) => ({ ...prev, profile, riskProfile }))}
      />
    );
  }

  const { profile, expenses } = data;
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const balance = profile.income - totalExp;
  const savRate = profile.income > 0 ? Math.round((balance / profile.income) * 100) : 0;

  const currentLayer = LAYERS.find((l) => l.id === layer) || LAYERS[0];
  const currentTabMeta = currentLayer.tabs.find((t) => t.id === tab) || currentLayer.tabs[0];
  const Screen = SCREENS[tab] || SCREENS[currentLayer.tabs[0].id];

  function navigate(nextLayer, nextTab) {
    setLayer(nextLayer);
    setTab(nextTab);
  }

  function openSettings() {
    setSettingsForm({ name: profile.name, income: profile.income, currency: profile.currency });
    setShowSettings(true);
  }

  function saveSettings() {
    updateData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...settingsForm, income: Number(settingsForm.income || prev.profile.income) },
    }));
    setShowSettings(false);
  }

  function toggleTheme() {
    updateData((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }

  function handleReset() {
    if (window.confirm('Reset all data? This cannot be undone.')) {
      resetAll();
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        layer={layer}
        tab={tab}
        onNavigate={navigate}
        profile={profile}
        savRate={savRate}
        onOpenSettings={openSettings}
        theme={data.theme || 'light'}
        onToggleTheme={toggleTheme}
      />

      <main className="main-scroll">
        <div className="page-header">
          <div>
            <div className="page-title">{currentTabMeta.label}</div>
            <div className="page-subtitle">{monthLabel()}</div>
          </div>
        </div>

        <Screen />
      </main>

      {showSettings && (
        <Modal onClose={() => setShowSettings(false)} title="⚙ Settings">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <TextInput label="Your name" value={settingsForm.name || ''} onChange={(e) => setSettingsForm((p) => ({ ...p, name: e.target.value }))} />
            <TextInput
              label="Monthly income"
              type="number"
              value={settingsForm.income || ''}
              onChange={(e) => setSettingsForm((p) => ({ ...p, income: e.target.value }))}
            />
            <SelectInput label="Currency" value={settingsForm.currency || 'INR'} onChange={(e) => setSettingsForm((p) => ({ ...p, currency: e.target.value }))}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.label}
                </option>
              ))}
            </SelectInput>
            <button className="btn" onClick={saveSettings}>
              Save Changes
            </button>
            <button className="btn-outline danger" style={{ marginTop: 4 }} onClick={handleReset}>
              🗑 Reset All Data
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
