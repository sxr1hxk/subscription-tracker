import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../server/app.js';

const valid = {
  name: 'Prime',
  price: 299,
  cycle: 'monthly',
  category: 'Entertainment',
  billingDate: '2026-03-20',
};

let mongo;
let server;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

async function request(method, path, { visitorId, body } = {}) {
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(visitorId && { 'X-Visitor-Id': visitorId }),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

async function newVisitor() {
  const { data } = await request('POST', '/visitors');
  return data.visitorId;
}

test('gives a new visitor sample data', async () => {
  const visitorId = await newVisitor();
  const { status, data } = await request('GET', '/subscriptions', { visitorId });
  assert.equal(status, 200);
  assert.equal(data.subscriptions.length, 6);
  assert.equal(data.summary.trialsEndingThisWeek, 1);
});

test('creates, updates and deletes a subscription', async () => {
  const visitorId = await newVisitor();
  const created = await request('POST', '/subscriptions', { visitorId, body: valid });
  assert.equal(created.status, 201);

  const path = `/subscriptions/${created.data._id}`;
  const updated = await request('PATCH', path, { visitorId, body: { price: 399 } });
  assert.equal(updated.data.price, 399);
  assert.equal(updated.data.name, 'Prime');

  assert.equal((await request('DELETE', path, { visitorId })).status, 204);
  assert.equal((await request('DELETE', path, { visitorId })).status, 404);
});

test('rejects a 101st subscription for a visitor', async () => {
  const visitorId = await newVisitor();
  for (let i = 0; i < 94; i++) {
    const created = await request('POST', '/subscriptions', {
      visitorId,
      body: { ...valid, name: `Sub ${i}` },
    });
    assert.equal(created.status, 201);
  }
  const rejected = await request('POST', '/subscriptions', {
    visitorId,
    body: valid,
  });
  assert.equal(rejected.status, 400);
  assert.equal(rejected.data.message, 'You can have at most 100 subscriptions');
});

test('returns a message for each invalid field', async () => {
  const visitorId = await newVisitor();
  const { status, data } = await request('POST', '/subscriptions', {
    visitorId,
    body: { ...valid, name: ' ', price: 'abc', billingDate: '2026-02-30' },
  });
  assert.equal(status, 400);
  assert.deepEqual(Object.keys(data.errors).sort(), ['billingDate', 'name', 'price']);
});

test('keeps visitors away from each other', async () => {
  const [owner, other] = [await newVisitor(), await newVisitor()];
  const { data } = await request('POST', '/subscriptions', { visitorId: owner, body: valid });
  const path = `/subscriptions/${data._id}`;
  const options = { visitorId: other, body: { price: 1, visitorId: other } };
  assert.equal((await request('PATCH', path, options)).status, 404);
  assert.equal((await request('DELETE', path, { visitorId: other })).status, 404);
});

test('handles bad requests', async () => {
  const visitorId = await newVisitor();
  assert.equal((await request('GET', '/subscriptions')).status, 401);
  assert.equal((await request('DELETE', '/subscriptions/123', { visitorId })).status, 400);
  assert.equal((await request('POST', '/subscriptions', { visitorId, body: '{' })).status, 400);
  assert.equal((await request('POST', '/subscriptions', { visitorId })).status, 400);
  assert.equal((await request('GET', '/unknown')).status, 404);
});

test('saves a budget and rejects a bad one', async () => {
  const visitorId = await newVisitor();
  const save = (budget) => request('PATCH', '/visitors/budget', { visitorId, body: { budget } });
  assert.equal((await save(4000)).status, 200);
  assert.equal((await save(0)).status, 400);
  assert.equal((await save('abc')).status, 400);
  const { data } = await request('GET', '/subscriptions', { visitorId });
  assert.equal(data.budget, 4000);
});
