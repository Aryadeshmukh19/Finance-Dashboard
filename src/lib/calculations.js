// ---------------------------------------------------------------------------
// Deterministic financial math.
//
// Per the architecture blueprint: this file is the ONLY source of numbers
// like CAGR, future value, and years-to-goal. Any AI/chat layer added later
// must consume these outputs rather than generating figures itself — that
// separation is what keeps "AI insight" copy honest.
//
// All rates in % (e.g. 12 for 12%), all periods explicit (months vs years).
// ---------------------------------------------------------------------------

/** Future value of a monthly SIP (annuity due — deposit at start of month). */
export function sipFutureValue(monthlyAmount, annualRatePct, years) {
  const months = Math.round(years * 12);
  const i = annualRatePct / 100 / 12;
  if (months <= 0) return 0;
  if (i === 0) return monthlyAmount * months;
  const fv = monthlyAmount * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
  return fv;
}

/** Total principal contributed to a SIP over the period. */
export function sipInvested(monthlyAmount, years) {
  return monthlyAmount * Math.round(years * 12);
}

/** Future value of a one-time lump sum. */
export function lumpSumFutureValue(principal, annualRatePct, years) {
  return principal * Math.pow(1 + annualRatePct / 100, years);
}

/** Deflate a future value back to today's purchasing power. */
export function inflationAdjust(futureValue, inflationPct, years) {
  return futureValue / Math.pow(1 + inflationPct / 100, years);
}

/** Rough long-term capital gains tax estimate (simplified, India-style flat rate on gains — not tax advice). */
export function estimateTax(futureValue, principal, taxRatePct = 12.5) {
  const gain = Math.max(0, futureValue - principal);
  return gain * (taxRatePct / 100);
}

/**
 * Given a target amount, current savings, a monthly SIP, and an expected
 * annual return, find how many months it takes to reach the target.
 * Uses month-by-month simulation rather than a closed-form solve, since
 * "lump sum growing" + "SIP growing" don't combine into one clean formula.
 * Returns { months, years, reached (bool within capMonths) }.
 */
export function monthsToReachGoal(target, currentSavings, monthlySip, annualRatePct, capYears = 50) {
  const i = annualRatePct / 100 / 12;
  const capMonths = capYears * 12;
  let balance = currentSavings;
  if (balance >= target) return { months: 0, years: 0, reached: true };

  for (let m = 1; m <= capMonths; m++) {
    balance = balance * (1 + i) + monthlySip;
    if (balance >= target) {
      return { months: m, years: Math.round((m / 12) * 10) / 10, reached: true };
    }
  }
  return { months: capMonths, years: capYears, reached: false };
}

/**
 * Monthly SIP required to reach a target within a given number of years,
 * given current savings growing at the same assumed rate.
 * Solved algebraically for P given the annuity-due FV formula.
 */
export function sipRequiredForGoal(target, currentSavings, annualRatePct, years) {
  const months = Math.round(years * 12);
  const i = annualRatePct / 100 / 12;
  if (months <= 0) return target - currentSavings > 0 ? target - currentSavings : 0;

  const growthOfCurrent = currentSavings * Math.pow(1 + i, months);
  const remaining = target - growthOfCurrent;
  if (remaining <= 0) return 0;
  if (i === 0) return remaining / months;

  const annuityFactor = ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
  return remaining / annuityFactor;
}

/**
 * A simplified "probability of success" heuristic — NOT a Monte Carlo
 * simulation. It compares the plan's required return against the assumed
 * band for the user's stated risk appetite: if the required return sits
 * comfortably within the "low" end of the band, confidence is high; if it
 * exceeds the "high" end, the goal likely needs a plan change.
 * Always surfaced in the UI as an estimate, never a guarantee.
 */
export function goalConfidence(requiredAnnualRatePct, band) {
  if (!band) return { label: 'Unknown', level: 'info' };
  if (requiredAnnualRatePct <= band.low) return { label: 'High confidence', level: 'success' };
  if (requiredAnnualRatePct <= band.mid) return { label: 'Moderate confidence', level: 'info' };
  if (requiredAnnualRatePct <= band.high) return { label: 'Ambitious — at the edge of your risk band', level: 'warning' };
  return { label: 'Unlikely at your current risk profile', level: 'danger' };
}

/**
 * Retirement corpus needed using the withdrawal-rate method:
 * corpus = inflation-adjusted annual expenses / safe withdrawal rate.
 */
export function retirementCorpusNeeded(currentMonthlyExpenses, inflationPct, yearsToRetirement, withdrawalRatePct = 4) {
  const futureMonthlyExpenses = currentMonthlyExpenses * Math.pow(1 + inflationPct / 100, yearsToRetirement);
  const futureAnnualExpenses = futureMonthlyExpenses * 12;
  return futureAnnualExpenses / (withdrawalRatePct / 100);
}

/** Expected sustainable monthly income the corpus can generate in retirement. */
export function retirementMonthlyIncome(corpus, withdrawalRatePct = 4) {
  return (corpus * (withdrawalRatePct / 100)) / 12;
}

/** Recommended emergency fund size. */
export function emergencyFundTarget(monthlyExpenses, monthsCoverage = 6) {
  return monthlyExpenses * monthsCoverage;
}

/** How many months to build the remaining emergency fund gap. */
export function monthsToBuildEmergencyFund(target, current, monthlyContribution) {
  const gap = target - current;
  if (gap <= 0) return 0;
  if (monthlyContribution <= 0) return Infinity;
  return Math.ceil(gap / monthlyContribution);
}

/** Simple 0–100 financial health score from a few known-good signals. */
export function financialHealthScore({ savingsRatePct, emergencyMonthsCovered, budgetOverages, goalsOnTrackPct }) {
  let score = 0;
  score += Math.max(0, Math.min(35, (savingsRatePct / 20) * 35)); // up to 35 pts at 20%+ savings rate
  score += Math.max(0, Math.min(25, (emergencyMonthsCovered / 6) * 25)); // up to 25 pts at 6mo covered
  score += Math.max(0, 20 - budgetOverages * 5); // lose 5 pts per over-budget category, floor 0
  score += Math.max(0, Math.min(20, (goalsOnTrackPct / 100) * 20));
  return Math.round(Math.max(0, Math.min(100, score)));
}
