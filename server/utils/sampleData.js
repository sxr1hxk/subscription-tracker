import { addDays } from './billing.js';

export const SAMPLE_BUDGET = 2500;

const samples = [
  { name: 'Netflix', price: 499, cycle: 'monthly', category: 'Entertainment', dueIn: 3 },
  { name: 'Spotify', price: 119, cycle: 'monthly', category: 'Music', dueIn: 6 },
  { name: 'Gym membership', price: 1200, cycle: 'monthly', category: 'Health', dueIn: 12, isUnused: true },
  { name: 'Google One', price: 1300, cycle: 'yearly', category: 'Productivity', dueIn: 74 },
  { name: 'Canva Pro', price: 500, cycle: 'monthly', category: 'Productivity', dueIn: 1, isTrial: true },
  { name: 'Coursera', price: 2400, cycle: 'monthly', category: 'Education', dueIn: 19, isCancelled: true },
];

export function sampleSubscriptions(visitorId, today) {
  return samples.map(({ dueIn, ...sample }) => ({
    ...sample,
    visitorId,
    billingDate: addDays(today, dueIn),
  }));
}
