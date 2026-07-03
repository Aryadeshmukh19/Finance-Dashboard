// ---------------------------------------------------------------------------
// Insight generation.
//
// This is deliberately rule-based, not an LLM call: the frontend has no
// secure place to hold an Anthropic API key (see README — Phase 0 backend
// is required first), and shipping a key in a static bundle would leak it.
//
// The shape returned here — { level, text, source: 'rules' } — is the same
// shape a future `/api/insights` endpoint (rules engine + Claude explainer,
// per the architecture doc) should return, so swapping this module for a
// real API call later is a drop-in replacement, not a redesign.
// ---------------------------------------------------------------------------

import { ASSUMED_CAGR_BAND } from './constants';
import { monthsToBuildEmergencyFund } from './calculations';

export function generateInsights({ profile, riskProfile, expenses, budgets, goals, savRate }) {
  const insights = [];
  const currency = profile?.currency || 'INR';
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const monthlyExpenseEstimate = totalExp; // single-month snapshot in v2; multi-month averaging is a Phase-1+ data need

  if (savRate < 20 && profile?.income > 0) {
    insights.push({
      level: 'warning',
      text: `Your savings rate is ${savRate}%, below the commonly-cited 20% target. Consider trimming discretionary categories or increasing income before committing to new SIPs.`,
      source: 'rules',
    });
  } else if (profile?.income > 0) {
    insights.push({
      level: 'success',
      text: `Your savings rate of ${savRate}% is at or above the 20% target — you have room to direct more toward long-term goals.`,
      source: 'rules',
    });
  }

  // Budget overage insight
  Object.entries(budgets).forEach(([category, limit]) => {
    const spent = expenses.filter((e) => e.category === category).reduce((s, e) => s + e.amount, 0);
    if (limit > 0 && spent > limit) {
      insights.push({
        level: 'danger',
        text: `You're over budget on ${category} this month. Review recent transactions in that category before it affects your savings rate.`,
        source: 'rules',
      });
    }
  });

  // Risk profile vs goal horizon mismatch (simplified heuristic)
  if (riskProfile?.appetite === 'Conservative' && goals.some((g) => g.type === 'wealth' || g.type === 'retirement')) {
    const band = ASSUMED_CAGR_BAND['Conservative'];
    insights.push({
      level: 'info',
      text: `Your risk profile is Conservative (assumed ${band.low}–${band.high}% long-run return band), which may require a longer horizon or higher SIP to reach long-term goals like retirement or wealth creation. This isn't a suggestion to take on more risk than you're comfortable with — just a trade-off worth seeing clearly.`,
      source: 'rules',
    });
  }

  // Emergency fund progress, if such a goal exists
  const emergencyGoal = goals.find((g) => g.type === 'emergency');
  if (emergencyGoal) {
    const monthsLeft = monthsToBuildEmergencyFund(
      emergencyGoal.target,
      emergencyGoal.saved,
      Math.max(0, (profile?.income || 0) * 0.1)
    );
    if (Number.isFinite(monthsLeft) && monthsLeft > 0) {
      insights.push({
        level: 'info',
        text: `At an assumed 10% of income set aside monthly, your emergency fund would be complete in about ${monthsLeft} month${monthsLeft === 1 ? '' : 's'}.`,
        source: 'rules',
      });
    }
  }

  if (insights.length === 0) {
    insights.push({
      level: 'info',
      text: 'Add a few transactions and a goal to start seeing personalized insights here.',
      source: 'rules',
    });
  }

  return insights;
}
