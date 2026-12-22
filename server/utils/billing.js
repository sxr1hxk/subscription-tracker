const DAY = 24 * 60 * 60 * 1000;
const PAYMENTS_PER_YEAR = { weekly: 52, monthly: 12, yearly: 1 };

const parse = (date) => new Date(`${date}T00:00:00Z`);
const format = (date) => date.toISOString().slice(0, 10);

export function isDateString(value) {
  if (typeof value !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parse(value);
  return !Number.isNaN(date.getTime()) && format(date) === value;
}

export function daysBetween(from, to) {
  return Math.round((parse(to) - parse(from)) / DAY);
}

export function addDays(date, days) {
  return format(new Date(parse(date).getTime() + days * DAY));
}

export function addMonths(date, months) {
  const start = parse(date);
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return format(new Date(Date.UTC(year, month, Math.min(start.getUTCDate(), lastDay))));
}

export function nextRenewal(billingDate, cycle, today) {
  let date = billingDate;
  for (let count = 1; date < today; count += 1) {
    if (cycle === 'weekly') date = addDays(billingDate, count * 7);
    if (cycle === 'monthly') date = addMonths(billingDate, count);
    if (cycle === 'yearly') date = addMonths(billingDate, count * 12);
  }
  return date;
}

export function withBilling(subscription, today) {
  const renewal = nextRenewal(subscription.billingDate, subscription.cycle, today);
  return {
    ...subscription,
    nextRenewal: renewal,
    daysLeft: daysBetween(today, renewal),
    onTrial: subscription.isTrial && subscription.billingDate >= today,
    yearlyCost: subscription.price * PAYMENTS_PER_YEAR[subscription.cycle],
  };
}

export function summarise(subscriptions) {
  const active = subscriptions.filter((item) => !item.isCancelled);
  const paid = active.filter((item) => !item.onTrial);
  const sumYearly = (items) => items.reduce((total, item) => total + item.yearlyCost, 0);
  const yearlyTotal = sumYearly(paid);
  const categories = [...new Set(paid.map((item) => item.category))];

  return {
    yearlyTotal,
    monthlyTotal: yearlyTotal / 12,
    renewalsThisWeek: paid.filter((item) => item.daysLeft <= 7).length,
    trialsEndingThisWeek: active.filter((item) => item.onTrial && item.daysLeft <= 7).length,
    possibleSavings: sumYearly(paid.filter((item) => item.isUnused)),
    byCategory: categories
      .map((category) => ({
        category,
        monthly: sumYearly(paid.filter((item) => item.category === category)) / 12,
      }))
      .sort((a, b) => b.monthly - a.monthly),
  };
}
