# Contributing

Thank you for your interest in improving Shamsgiyat!

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` if you want to test forms, Turnstile, or Upstash Redis integrations locally.

## Quality Checks

Before opening a pull request, please make sure all checks pass:

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm test
npm run build
node scripts/check-bundle-budget.mjs
```

## Guidelines

- Preserve both Arabic (`ar`, RTL) and English (`en`, LTR) support using logical Tailwind properties (`start-`, `end-`, `ms-`, `me-`, `ps-`, `pe-`).
- Respect both **Daylight** and **Dusk** themes as well as the `full`, `balanced`, and `minimal` performance modes.
- Keep each app's experience isolated under `src/components/apps/<app-id>/`.
