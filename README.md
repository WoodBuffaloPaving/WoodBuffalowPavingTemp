# Wood Buffalo Paving Temp

Static Worker deployment for the Wood Buffalo Paving site with Resend-backed form handlers.

## What’s included

- A static site served from Cloudflare Workers static assets.
- A single Worker entrypoint for the two form endpoints.
- Resend email delivery for contact and subscribe submissions.

## Project structure

- `src/worker.js`: Worker entrypoint.
- `src/resend.js`: shared Resend mail helper used by the Worker routes.
- `index.html`, `styles.css`, `script.js`, `assets/`: static assets served by the Worker.

## Agent routing

This repo uses the shared agent system under `C:\Users\lance\.agents`.

Boot order:

1. `C:\Users\lance\.agents\domains-index.yaml`
2. matching guide in `C:\Users\lance\.agents\domains\`
3. selected workflow in `C:\Users\lance\.agents\skills\`

Reusable skills and domains should be maintained in `.agents`, not copied into this repo.

## Required environment variables

Configure these as Worker secrets or vars before enabling forms:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `RESEND_TO_EMAIL`

If `RESEND_FROM_EMAIL` and `RESEND_TO_EMAIL` are not set, the Worker falls back to:

- From: `Wood Buffalo Paving <onboarding@resend.dev>`
- To: `info@wbpaving.ca`

## Local development

1. Install dependencies with `npm install`.
2. Copy `.dev.vars.example` to `.dev.vars` and fill in the Resend values.
3. Run `npm run dev`.

The Worker will serve the site and handle:

- `/api/contact`
- `/api/subscribe`

## Deploying to Cloudflare Workers

1. Authenticate Wrangler with `npx wrangler whoami` or `npx wrangler login`.
2. Install dependencies with `npm install`.
3. Set Worker secrets:
   - `npx wrangler secret put RESEND_API_KEY`
4. Set Worker vars if you want non-default sender/recipient values:
   - `RESEND_FROM_EMAIL`
   - `RESEND_TO_EMAIL`
5. Deploy with `npm run deploy`.
