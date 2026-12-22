import { HttpError } from './errors.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export function requireVisitor(req, res, next) {
  const visitorId = req.get('X-Visitor-Id');
  if (!UUID.test(visitorId)) throw new HttpError(401, 'Missing or invalid visitor id');
  req.visitorId = visitorId;
  next();
}
