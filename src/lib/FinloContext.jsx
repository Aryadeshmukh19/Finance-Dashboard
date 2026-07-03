import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { blankState, loadState, persistState, clearState } from './storage';

const FinloContext = createContext(null);

export function FinloProvider({ children }) {
  const [data, setData] = useState(() => loadState());

  const updateData = useCallback((fn) => {
    setData((prev) => {
      const next = typeof fn === 'function' ? fn(prev) : { ...prev, ...fn };
      persistState(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    clearState();
    setData({ ...blankState });
  }, []);

  // Apply theme to the document root so CSS custom properties switch globally
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.theme || 'light');
  }, [data.theme]);

  // Monthly recurring auto-apply (unchanged behavior from v1, now inside the provider)
  useEffect(() => {
    const thisMonth = new Date().toISOString().slice(0, 7);
    if (!data.profile || data.lastRecurringApplied === thisMonth || !data.recurring.length) return;
    updateData((prev) => {
      const added = prev.recurring.map((r) => ({
        id: Date.now() + Math.random(),
        amount: r.amount,
        category: r.category,
        note: `${r.note} (auto)`,
        date: `${thisMonth}-${String(r.day).padStart(2, '0')}`,
        recurring: true,
      }));
      return { ...prev, expenses: [...prev.expenses, ...added], lastRecurringApplied: thisMonth };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.profile]);

  return (
    <FinloContext.Provider value={{ data, updateData, resetAll }}>{children}</FinloContext.Provider>
  );
}

export function useFinlo() {
  const ctx = useContext(FinloContext);
  if (!ctx) throw new Error('useFinlo must be used within a FinloProvider');
  return ctx;
}
