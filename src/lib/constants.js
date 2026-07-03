// Hex values on purpose (not CSS custom properties): these feed Recharts
// `fill` props and are string-concatenated for alpha-blended badges
// (`${color}22`), neither of which works with var(--token) references.
// The same values are mirrored as --cat-* tokens in styles/tokens.css for
// any pure-CSS usage.
export const CATS = [
  { name: 'Housing', icon: '🏠', color: '#1a535c' },
  { name: 'Food', icon: '🍔', color: '#4ecdc4' },
  { name: 'Transport', icon: '🚗', color: '#ff6b6b' },
  { name: 'Entertainment', icon: '🎬', color: '#ffd93d' },
  { name: 'Health', icon: '💊', color: '#6bcb77' },
  { name: 'Shopping', icon: '🛍️', color: '#a855f7' },
  { name: 'Utilities', icon: '⚡', color: '#f97316' },
  { name: 'Education', icon: '📚', color: '#3b82f6' },
  { name: 'Other', icon: '📦', color: '#94a3b8' },
];

export const PERSONALITIES = [
  { key: 'housing', label: 'The Homebody', emoji: '🏠', desc: 'Your castle is your priority.' },
  { key: 'food', label: 'The Foodie', emoji: '🍔', desc: "Life's too short for bad meals." },
  { key: 'transport', label: 'The Road Warrior', emoji: '🚗', desc: 'Always on the move.' },
  { key: 'entertainment', label: 'The Entertainer', emoji: '🎬', desc: 'You know how to have fun.' },
  { key: 'shopping', label: 'The Trendsetter', emoji: '🛍️', desc: 'Style is an investment.' },
  { key: 'health', label: 'The Wellness Guru', emoji: '💊', desc: 'Health is wealth.' },
  { key: 'education', label: 'The Scholar', emoji: '📚', desc: 'Always investing in yourself.' },
  { key: 'utilities', label: 'The Pragmatist', emoji: '⚡', desc: 'Keeping the lights on.' },
  { key: 'other', label: 'The Wildcard', emoji: '🎲', desc: 'Life is full of surprises.' },
];

// Layer > tab navigation (replaces the old flat sidebar)
export const LAYERS = [
  {
    id: 'track',
    label: 'Track',
    tabs: [
      { id: 'overview', icon: '⬡', label: 'Home' },
      { id: 'expenses', icon: '↕', label: 'Transactions' },
      { id: 'budget', icon: '⊞', label: 'Budgets' },
      { id: 'recurring', icon: '↻', label: 'Recurring' },
    ],
  },
  {
    id: 'plan',
    label: 'Plan',
    tabs: [
      { id: 'goals', icon: '◎', label: 'Goals' },
      { id: 'retirement', icon: '🌤', label: 'Retirement' },
      { id: 'emergency', icon: '🛟', label: 'Emergency Fund' },
      { id: 'risk', icon: '⚖', label: 'Risk Profile' },
    ],
  },
  {
    id: 'invest',
    label: 'Invest',
    tabs: [
      { id: 'sip', icon: '📈', label: 'SIP Calculator' },
      { id: 'lumpsum', icon: '💼', label: 'Lump Sum' },
      { id: 'goalcalc', icon: '🎯', label: 'Goal Achievement' },
    ],
  },
];

export const GOAL_TYPES = [
  { key: 'retirement', label: 'Retirement', icon: '🌤' },
  { key: 'house', label: 'Buying a House', icon: '🏡' },
  { key: 'emergency', label: 'Emergency Fund', icon: '🛟' },
  { key: 'education', label: 'Child Education', icon: '🎓' },
  { key: 'car', label: 'Car Purchase', icon: '🚙' },
  { key: 'vacation', label: 'Vacation', icon: '✈️' },
  { key: 'wealth', label: 'Wealth Creation', icon: '💎' },
  { key: 'passive_income', label: 'Passive Income', icon: '💵' },
  { key: 'tax_saving', label: 'Tax Saving', icon: '🧾' },
  { key: 'wedding', label: 'Wedding', icon: '💍' },
  { key: 'custom', label: 'Custom Goal', icon: '🎯' },
];

export const RISK_APPETITE = ['Conservative', 'Moderate', 'Aggressive'];
export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const INVESTMENT_PREFERENCE = ['Safe Returns', 'Balanced', 'Maximum Growth'];

// Simplified assumed long-run annual return bands by risk appetite.
// These are ASSUMPTIONS for calculator defaults only — never presented as
// guarantees, and replaced by live market data once Phase 2 (see README) lands.
export const ASSUMED_CAGR_BAND = {
  Conservative: { low: 6, mid: 8, high: 10 },
  Moderate: { low: 9, mid: 11, high: 13 },
  Aggressive: { low: 11, mid: 14, high: 17 },
};

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
];
