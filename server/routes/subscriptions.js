import { Router } from 'express';
import { HttpError } from '../errors.js';
import Subscription from '../models/Subscription.js';
import Visitor from '../models/Visitor.js';
import { requireVisitor } from '../requireVisitor.js';
import { summarise, withBilling } from '../utils/billing.js';
import { getToday } from '../utils/today.js';

const EDITABLE_FIELDS = [
  'name',
  'price',
  'cycle',
  'category',
  'billingDate',
  'isTrial',
  'isUnused',
  'isCancelled',
];

const router = Router();

function pickFields(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => field in body).map((field) => [field, body[field]]),
  );
}

router.use(requireVisitor);

router.get('/', async (req, res) => {
  const today = getToday(req);
  const [records, visitor] = await Promise.all([
    Subscription.find({ visitorId: req.visitorId }).lean(),
    Visitor.findById(req.visitorId).lean(),
  ]);
  const subscriptions = records
    .map((record) => withBilling(record, today))
    .sort((a, b) => a.isCancelled - b.isCancelled || a.daysLeft - b.daysLeft);
  res.json({
    subscriptions,
    summary: summarise(subscriptions),
    budget: visitor?.budget ?? null,
  });
});

router.post('/', async (req, res) => {
  const count = await Subscription.countDocuments({ visitorId: req.visitorId });
  if (count >= 100) throw new HttpError(400, 'You can have at most 100 subscriptions');
  const subscription = await Subscription.create({
    ...pickFields(req.body),
    visitorId: req.visitorId,
  });
  res.status(201).json(subscription);
});

router.patch('/:id', async (req, res) => {
  const subscription = await Subscription.findOne({
    _id: req.params.id,
    visitorId: req.visitorId,
  });
  if (!subscription) throw new HttpError(404, 'Subscription not found');
  subscription.set(pickFields(req.body));
  await subscription.save();
  res.json(subscription);
});

router.delete('/:id', async (req, res) => {
  const { deletedCount } = await Subscription.deleteOne({
    _id: req.params.id,
    visitorId: req.visitorId,
  });
  if (!deletedCount) throw new HttpError(404, 'Subscription not found');
  res.status(204).end();
});

export default router;
