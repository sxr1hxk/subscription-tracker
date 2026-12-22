import express from 'express';
import { connectDb } from './db.js';
import { handleError, notFound } from './errors.js';
import subscriptions from './routes/subscriptions.js';
import visitors from './routes/visitors.js';

const app = express();

app.use(express.json());
app.use(async (req, res, next) => {
  await connectDb();
  next();
});
app.use('/api/visitors', visitors);
app.use('/api/subscriptions', subscriptions);
app.use(notFound);
app.use(handleError);

export default app;
