# AI Catalog Ad Tool MVP

Shopify-first client portal for generating framed product creatives for Meta catalog ads. V1 keeps Meta campaign work manual: generate creatives, export images/CSV, run tests in Meta Ads Manager, and enter performance results back into the dashboard.

## What is included

- Client/workspace-style portal UI with agency and client views.
- Shopify import API route using Admin GraphQL.
- Demo products so the portal is usable without credentials.
- Five fixed creative templates: discount, bestseller, price drop, social proof, and new arrival.
- Server-side creative generation endpoint powered by `sharp`.
- AI ad copy endpoint using OpenAI when `OPENAI_API_KEY` is available, with fallback copy when it is not.
- Manual performance tracking and winner/loser insights by template.
- CSV export mapping product, template, offer, CTA, campaign notes, and creative file name.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Shopify credentials

Create a custom Shopify app for each client store and add:

- `SHOPIFY_STORE_DOMAIN`
- `SHOPIFY_ADMIN_ACCESS_TOKEN`

The app needs product read access. If credentials are missing, the import endpoint returns demo products.

## V1 boundary

This app intentionally does not create or manage Meta campaigns. Export the generated creatives and run the tests manually inside Meta Ads Manager until the workflow proves ROI with real clients.
