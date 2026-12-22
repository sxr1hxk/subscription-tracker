import { isDateString } from './billing.js';

export function getToday(req) {
  return isDateString(req.query.today) ? req.query.today : new Date().toISOString().slice(0, 10);
}
