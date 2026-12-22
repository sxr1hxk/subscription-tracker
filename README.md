# Subscription Tracker

A web app that shows what your subscriptions cost, when they renew and which ones you could drop. It helps people who lose track of free trials and automatic payments.

**Live app:** https://sage-subscription-tracker.vercel.app

![Dashboard](docs/dashboard.jpg)

## Features

- Monthly and yearly totals across weekly, monthly and yearly plans
- 3D cubes sized by yearly cost, which open a subscription when clicked
- Upcoming renewals and free trials about to end
- Monthly budget that shows how much is left
- Add, edit, cancel, restore and delete subscriptions
- Mark a subscription as unused to see the yearly savings
- Search by name, filter by category, sort by renewal date, price or name, and see spending by category
- One-window layout with no page scrolling on desktop, tablet and upright phones
- Sample data for each new visitor, with no sign-up
- Limit of 100 subscriptions per visitor

## Technologies

MongoDB with Mongoose, Express.js, React with Vite, and Node.js. The 3D cubes use CSS only.

## Architecture

```
client/src    React views, components and API calls
server        Express app, routes, Mongoose models and billing calculations
api           Entry point for Vercel
test          Billing and API tests
```

React calls the Express API, which validates the data, stores it in MongoDB and returns the subscriptions with their totals. On the first visit, the server creates a random visitor ID and sample data. The browser keeps the ID and sends it with each request, so visitors only see their own data.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/visitors` | Create a visitor with sample data |
| PATCH | `/api/visitors/budget` | Save the monthly budget |
| GET | `/api/subscriptions` | List subscriptions, totals and budget |
| POST | `/api/subscriptions` | Add a subscription |
| PATCH | `/api/subscriptions/:id` | Update a subscription |
| DELETE | `/api/subscriptions/:id` | Delete a subscription |

## Setup

You need Node.js 22.9 or later and a MongoDB database, such as a free MongoDB Atlas cluster.

1. Run `git clone https://github.com/sxr1hxk/subscription-tracker.git`, then `npm install` inside the folder.
2. Copy `.env.example` to `.env` and add your MongoDB connection string.

## Run

```
npm run dev
```

Open http://localhost:5173.

## Test

```
npm test
```

The API tests use a temporary MongoDB server, which is downloaded on the first run.

## AI development experience

I built the first version of this app with the help of an AI assistant (Claude). I then used Code0 in VS Code, with a free OpenRouter model, for the three tasks below.

### 1. Understanding the code

- **Asked:** What happens when a user clicks Save, from React to MongoDB?
- **Result:** Code0 traced the request through `SubscriptionForm.jsx`, `App.jsx`, `api.js`, the subscriptions route and the Mongoose model.
- **Check:** The path matched the code. It wrongly called `visitorId` a "tie-breaker" when it records who owns a subscription, and it left out the visitor ID check in `requireVisitor.js`.

![Code0 explaining the save flow](docs/code0-explain.jpg)

### 2. Sorting

- **Asked:** Add a dropdown to sort by renewal date, price or name, with cancelled subscriptions last.
- **Result:** Code0 changed `SubscriptionList.jsx`. Price compares yearly cost, so weekly, monthly and yearly plans are compared fairly.
- **Check:** All three options gave the right order with the sample data, and cancelled subscriptions stayed last.

![Code0 summary of the sorting change](docs/code0-sorting.jpg)

![Plans sorted by price](docs/sorting-result.png)

### 3. Subscription limit

- **Asked:** Allow at most 100 subscriptions per visitor and add a test.
- **Result:** Code0 added the limit correctly, but its test failed and it suggested restarting the server.
- **Check:** The real cause was that new visitors already have 6 sample subscriptions, so only 94 more fit. Claude helped find and correct this, and all 13 tests then passed.

![Code0 suggesting a server restart](docs/code0-limit.jpg)

![All 13 tests passing](docs/tests-passing.jpg)

### What I learned

- Code0 could not read the project until it was a Git repository with committed code.
- Its code was mostly right, but its explanation of the failed test was wrong, so AI output needs to be tested.

## Known limitations

- There are no accounts. Clearing browser data or changing browsers starts a new list.
- Cancelling here only updates the list. It does not cancel the real subscription.
- There are no email reminders, and all prices are in rupees.
- The API has no rate limiting.
