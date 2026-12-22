import { todayString } from './format.js';

const STORAGE_KEY = 'visitorId';
let visitorRequest;

async function send(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.fields = data.errors;
    throw error;
  }
  return data;
}

function getVisitorId() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved;

  visitorRequest ??= send(`/visitors?today=${todayString()}`, { method: 'POST' })
    .then(({ visitorId }) => {
      localStorage.setItem(STORAGE_KEY, visitorId);
      return visitorId;
    })
    .finally(() => {
      visitorRequest = undefined;
    });
  return visitorRequest;
}

async function sendAsVisitor(path, method = 'GET', body) {
  return send(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Visitor-Id': await getVisitorId() },
    body: body && JSON.stringify(body),
  });
}

export const getSubscriptions = () => sendAsVisitor(`/subscriptions?today=${todayString()}`);
export const createSubscription = (values) => sendAsVisitor('/subscriptions', 'POST', values);
export const updateSubscription = (id, values) =>
  sendAsVisitor(`/subscriptions/${id}`, 'PATCH', values);
export const deleteSubscription = (id) => sendAsVisitor(`/subscriptions/${id}`, 'DELETE');
export const saveBudget = (budget) => sendAsVisitor('/visitors/budget', 'PATCH', { budget });
