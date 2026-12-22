import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import Subscription from '../models/Subscription.js';
import Visitor from '../models/Visitor.js';
import { requireVisitor } from '../requireVisitor.js';
import { SAMPLE_BUDGET, sampleSubscriptions } from '../utils/sampleData.js';
import { getToday } from '../utils/today.js';

const router = Router();

router.post('/', async (req, res) => {
  const visitorId = randomUUID();
  await Visitor.create({ _id: visitorId, budget: SAMPLE_BUDGET });
  await Subscription.insertMany(sampleSubscriptions(visitorId, getToday(req)));
  res.status(201).json({ visitorId });
});

router.patch('/budget', requireVisitor, async (req, res) => {
  const visitor =
    (await Visitor.findById(req.visitorId)) ?? new Visitor({ _id: req.visitorId });
  visitor.budget = req.body?.budget;
  await visitor.save();
  res.json({ budget: visitor.budget });
});

export default router;
