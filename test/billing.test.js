import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDateString, nextRenewal, summarise, withBilling } from '../server/utils/billing.js';

test('keeps a billing date that has not passed', () => {
  assert.equal(nextRenewal('2026-03-10', 'monthly', '2026-03-10'), '2026-03-10');
  assert.equal(nextRenewal('2026-05-01', 'weekly', '2026-03-10'), '2026-05-01');
});

test('rolls weekly, monthly and yearly dates forward', () => {
  assert.equal(nextRenewal('2026-03-01', 'weekly', '2026-03-09'), '2026-03-15');
  assert.equal(nextRenewal('2025-11-15', 'monthly', '2026-03-16'), '2026-04-15');
  assert.equal(nextRenewal('2024-06-01', 'yearly', '2026-03-10'), '2026-06-01');
  assert.equal(nextRenewal('2024-01-05', 'yearly', '2026-03-10'), '2027-01-05');
});

test('uses the last day of shorter months', () => {
  assert.equal(nextRenewal('2026-01-31', 'monthly', '2026-02-01'), '2026-02-28');
  assert.equal(nextRenewal('2026-01-31', 'monthly', '2026-03-01'), '2026-03-31');
  assert.equal(nextRenewal('2024-02-29', 'yearly', '2025-01-01'), '2025-02-28');
});

test('rejects dates that do not exist', () => {
  assert.equal(isDateString('2026-02-28'), true);
  assert.equal(isDateString('2026-02-30'), false);
  assert.equal(isDateString('2026-13-01'), false);
  assert.equal(isDateString('9999-12-31'), false);
  assert.equal(isDateString({ $gt: '' }), false);
});

test('leaves trials and cancelled subscriptions out of the totals', () => {
  const base = { price: 100, cycle: 'monthly', category: 'Music', billingDate: '2026-03-12' };
  const items = [
    base,
    { ...base, isUnused: true },
    { ...base, isTrial: true },
    { ...base, isCancelled: true },
  ].map((item) => withBilling(item, '2026-03-10'));

  assert.deepEqual(summarise(items), {
    yearlyTotal: 2400,
    monthlyTotal: 200,
    renewalsThisWeek: 2,
    trialsEndingThisWeek: 1,
    possibleSavings: 1200,
    byCategory: [{ category: 'Music', monthly: 200 }],
  });
});

test('counts a trial as paid once it has ended', () => {
  const trial = {
    price: 100,
    cycle: 'monthly',
    category: 'Music',
    billingDate: '2026-03-01',
    isTrial: true,
  };
  assert.equal(summarise([withBilling(trial, '2026-03-10')]).monthlyTotal, 100);
});
