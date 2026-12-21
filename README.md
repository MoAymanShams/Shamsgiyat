# Shamsgiyat — الشمس للبرمجيات

Official website for **Shamsgiyat (الشمس للبرمجيات)** — an independent software studio crafting calm, offline-first, privacy-respecting applications for Android and Windows.

**Live Site:** [shamsgiyat.vercel.app](https://shamsgiyat.vercel.app)

---

## Applications Featured

| App | Platform | Overview |
| --- | --- | --- |
| **Watazawwadu (وتزودوا)** | Android | Offline-first Uthmani Mushaf, Adhkar, Tasbih, prayer times, and group Khatmahs. |
| **Khayal (خيال)** | Windows | Native drawing studio with Windows Ink pressure & tilt support. |
| **Baseera (بصيرة)** | Android | Child-friendly reading and syllable learning with local-only progress tracking. |
| **Shams Radio (راديو شمس)** | Android & Windows | Minimalist live radio player with custom MP3/AAC stream support. |

---

## Key Features

- **Bilingual Editorial Experience:** Full Arabic (RTL) and English (LTR) support with Thmanyah Serif/Sans Arabic typography and Cormorant Garamond for English.
- **Daylight & Dusk Themes:** Solar-inspired dual theme system with unified CSS design tokens and a performance mode toggle (`minimal` / `full`).
- **Bespoke System States:**
  - Six randomized solar `404` scenes (Horizon, Eclipse, Sundial, Solar Flare, Uncharted Orbit, Astrolabe).
  - Open-canvas orbital `500` error boundary and `global-error.tsx`.
  - Breathing orbital `loading.tsx`, `SunPreloader` iris reveal, `NavigationProgressBar`, and `OfflineBanner`.
- **FAQ-First Support Center (`/support`):**
  - Searchable, filterable FAQ accordion with staggered transitions, result counters, `Esc` to clear, and shareable deep links (`?app=`, `?type=`, `?open=1`, `?faq=`).
  - Progressive-disclosure contact form with live FAQ suggestions while typing the subject, mandatory pre-flight checklist for bug reports, local non-PII draft persistence, and BiDi-safe ticket receipt with one-click ID copy.
  - Multi-layer email verification: RFC-aware syntax check, disposable & RFC 2606/6761 reserved domain/subdomain blocking, Damerau-Levenshtein typo suggestions with false-positive guards, and bounded DNS MX / Null MX / IPv4+IPv6 fallback checks.
- **Security & Observability:**
  - Security headers and `Content-Security-Policy-Report-Only` configured in `next.config.ts`.
  - Cloudflare Turnstile, honeypot fields, and Upstash Redis rate limiting on API routes.
  - Vercel Web Analytics, Speed Insights, and masked Microsoft Clarity (`data-clarity-mask="true"`).
- **Release & Verification Ecosystem:** `/changelog` with deep linking (`?app=`), `/verify` SHA-256 checksum verification with clipboard toasts, `⌘K` command palette, RSS (`/feed.xml`), `sitemap.xml`, and dynamic Open Graph images.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide React
- **Motion & 3D:** GSAP, Lenis smooth scrolling, Three.js
- **Backend & Services:** Resend (email & newsletter), Upstash Redis (rate limiting & download counters), Cloudflare Turnstile
- **CI / Deployment:** GitHub Actions (`lint` → `next typegen` → `tsc --noEmit` → `build`) + Vercel

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # Automated lint, typegen, typecheck, and build
├── public/apps/               # App screenshots (Khayal & Watazawwadu)
├── src/
│   ├── app/                   # Routes, layouts, API handlers, OG images, error/loading states
│   │   └── api/               # /api/support, /api/newsletter, /api/downloads/[appId]
│   ├── components/            # Shared UI, forms, solar transitions, app-identity scenes
│   ├── data/                  # App catalog and localization strings
│   ├── fonts/thmanyah/        # Self-hosted Thmanyah Arabic font family
│   └── lib/                   # Email validation, DNS MX checks, rate limiting, site helpers
├── next.config.ts
└── tsconfig.json
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local development server (Turbopack) |
| `npm run build` | Create production build |
| `npm run start` | Run production server locally |
| `npm run lint` | Run ESLint checks |
| `npx next typegen && npx tsc --noEmit` | Generate Next.js route types and run TypeScript check |

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development, or configure these in Vercel Project Settings:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (`https://shamsgiyat.vercel.app`) |
| `RESEND_API_KEY` | Enables real email delivery for `/api/support` and `/api/newsletter` |
| `SUPPORT_EMAIL` | Destination inbox for support submissions |
| `RESEND_FROM` | Optional sender address (defaults to `onboarding@resend.dev`) |
| `RESEND_AUDIENCE_ID` | Optional Resend Audience ID for release notes newsletter |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile client key |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile server verification key |
| `NEXT_PUBLIC_CLARITY_PROJECT_ID` | Optional Microsoft Clarity project ID |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL for rate limiting & download counts |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis auth token |

> **Note:** When `RESEND_API_KEY` is omitted locally, `/api/support` and `/api/newsletter` safely return mock success responses in development without sending real emails.

---

## License

© Shamsgiyat (الشمس للبرمجيات). All rights reserved.
