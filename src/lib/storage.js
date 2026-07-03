// ---------------------------------------------------------------------------
// Repository layer.
//
// Today this is backed by localStorage, same as v1. The point of isolating it
// here — instead of calling localStorage directly from components — is that
// Phase 0 of the roadmap (real backend + auth + Postgres) becomes a matter of
// rewriting the two functions below to call `fetch('/api/profile')` etc.,
// with zero changes anywhere else in the app. Nothing in components/ should
// ever import localStorage directly.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'finlo_v2';

export const blankState = {
  profile: null, // { name, income, currency }
  riskProfile: null, // { appetite, experience, preference }
  expenses: [],
  goals: [],
  budgets: {},
  recurring: [],
  lastRecurringApplied: null,
  theme: 'light',
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...blankState };
    return { ...blankState, ...JSON.parse(raw) };
  } catch {
    return { ...blankState };
  }
}

export function persistState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage can throw in private-browsing/quota-exceeded cases —
    // fail silently rather than crash the app; a real backend removes this
    // failure mode entirely.
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
