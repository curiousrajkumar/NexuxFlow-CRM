/**
 * Compute subscription start and expiry dates for a given plan and billing cycle.
 */
const computePlanDates = (plan, billingCycle = 'monthly') => {
  if (!plan || plan === 'Free') {
    return { planStartDate: null, planEndDate: null };
  }

  const start = new Date();
  const end = new Date(start);
  if (billingCycle === 'annual') {
    end.setFullYear(end.getFullYear() + 1);
  } else {
    end.setDate(end.getDate() + 30);
  }
  return { planStartDate: start, planEndDate: end };
};

module.exports = { computePlanDates };
