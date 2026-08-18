# Channel Profit Analyst

Evidence-first analytics for owned Facebook Page, YouTube and TikTok channel data.

The product contract is defined by [`DNA_LOCK.md`](./DNA_LOCK.md). Do not implement features that conflict with it without explicit product-owner approval and a DNA version bump.

## Phase 0 setup

Requirements:

- Node.js >= 20.9
- npm
- PostgreSQL

```bash
cp .env.example .env.local
npm install
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Then set a real `DATABASE_URL` in `.env.local` and run:

```bash
npm run db:migrate
npm run dev
```

For browser smoke tests:

```bash
npx playwright install chromium
npm run test:e2e
```

## Safety defaults

- Read-only platform scope in MVP.
- No platform secrets in source, logs, browser localStorage, or plain-text database fields.
- No AI outbound calls in Phase 0.
- Missing platform capability is reported as unavailable rather than inferred.
