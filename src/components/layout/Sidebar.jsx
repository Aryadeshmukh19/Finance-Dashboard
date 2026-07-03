import { LAYERS } from '../../lib/constants';
import { Bar } from '../ui/Meters';

export default function Sidebar({ layer, tab, onNavigate, profile, savRate, onOpenSettings, theme, onToggleTheme }) {
  const activeLayer = LAYERS.find((l) => l.id === layer) || LAYERS[0];

  return (
    <nav className="sidebar" aria-label="Main navigation">
      <div className="sidebar-logo">
        <div className="brand-word">Finlo</div>
        <div className="brand-sub">Hi, {profile.name} 👋</div>
      </div>

      <div className="layer-switch" role="tablist" aria-label="Product area">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={l.id === layer}
            className={`layer-tab ${l.id === layer ? 'active' : ''}`}
            onClick={() => onNavigate(l.id, l.tabs[0].id)}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="tab-list">
        {activeLayer.tabs.map((t) => (
          <button
            key={t.id}
            className={`nav-item ${t.id === tab ? 'active' : ''}`}
            onClick={() => onNavigate(layer, t.id)}
            aria-current={t.id === tab ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden="true">
              {t.icon}
            </span>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <div className="sidebar-footer">
        <div className="savings-widget">
          <div className="savings-widget-label">Savings Rate</div>
          <div className="savings-widget-value">{savRate}%</div>
          <Bar value={Math.max(savRate, 0)} max={100} color="var(--color-accent)" h={5} />
          <div className="savings-widget-target">Target: 20%</div>
        </div>

        <button className="theme-toggle" onClick={onToggleTheme} aria-pressed={theme === 'dark'}>
          {theme === 'dark' ? '☀ Light mode' : '🌙 Dark mode'}
        </button>

        <button className="settings-btn" onClick={onOpenSettings}>
          ⚙ Settings
        </button>
      </div>
    </nav>
  );
}
