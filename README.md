# Subscription Tracker

A web app that shows what your subscriptions cost, when they renew and which ones you could drop. It helps people who lose track of free trials and automatic payments.

![Dashboard](docs/dashboard.jpg)

## Features

- Monthly and yearly totals across weekly, monthly and yearly plans
- 3D cubes sized by yearly cost, which open a subscription when clicked
- Upcoming renewals and free trials about to end
- Monthly budget that shows how much is left
- Add, edit, cancel, restore and delete subscriptions
- Mark a subscription as unused to see the yearly savings
- Search by name, filter by category and see spending by category
- One-window layout with no page scrolling on desktop, tablet and upright phones
- Sample data for each new visitor, with no sign-up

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

## Known limitations

- There are no accounts. Clearing browser data or changing browsers starts a new list.
- Cancelling here only updates the list. It does not cancel the real subscription.
- There are no email reminders, and all prices are in rupees.
- The API has no rate limiting.
