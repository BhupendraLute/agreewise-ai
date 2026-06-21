# AI Agent Handbook - AgreeWise AI

## Project Overview
AgreeWise is a Next.js 16 (App Router) web app that simplifies legal PDFs (rental agreements, loan contracts, ToS) into plain language using generative AI. Each document is broken into clauses with: Simplified Description, Obligations, Rights, Risks (with risk_level + solution), and an Actionable Tip.

---

## Tech Stack
| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Styling | TailwindCSS 4, Shadcn/UI |
| Animation | Framer Motion |
| Database | MongoDB via Mongoose |
| Auth | NextAuth (Credentials + Google/GitHub OAuth) |
| AI | OpenCode Zen API — model `big-pickle` via `openai` SDK |
| PDF Parsing | `pdf-parse-fixed` (in-process, no external call) |

---

## Folder Structure
```
app/
  (auth)/           # signin / signup routes
  api/
    agreements/     # POST (create), GET+DELETE [id], POST upload/
    auth/           # NextAuth [...nextauth] + manual /signup
  dashboard/        # layout.tsx + page.tsx + agreements/ + upload-agreement/
  privacy/          # Privacy Policy page
  terms/            # Terms of Service page
  cookie-settings/  # Cookie Settings interactive page
  globals.css       # Tailwind 4 tokens (oklch color space)
  layout.tsx        # Root layout: ThemeProvider + SessionWrapper + CookieConsentBanner
  page.tsx          # Landing page

components/
  dashboard-components/   # See ui-components.md
  landing-page-components/
  auth-components/
  CookieConsentBanner.tsx
  ThemeToggle.tsx
  Navbar.tsx
  SessionWrapper.tsx

hooks/              # use-agreement-upload, use-agreement-analysis, use-agreement-chat
lib/
  db/mongoose.ts    # Cached MongoDB connection (ALWAYS import before model ops)
  genai.ts          # OpenCode Zen client wrapper
  rate-limit.ts     # Mongoose TTL-based rate limiter
models/
  agreement.model.ts
  rate-limit.model.ts
  user.model.ts
types/              # next-auth.d.ts session augmentation, pdf-parse-fixed.d.ts
proxy.ts            # Edge-runtime request guard (replaces middleware.ts)
```

---

## Critical Architectural Rules

### 1. DB Connection — always first
```ts
import { connectToDatabase } from "@/lib/db/mongoose";
await connectToDatabase(); // before any mongoose model operation
```

### 2. Mongoose Hook Registration Order
Register hooks **before** `mongoose.model()`. Post-compile hooks are silently ignored.
```ts
const Schema = new Schema({...});
Schema.pre("save", async fn);          // ← first
export const Model = models.X || model("X", Schema); // ← last
```

### 3. Edge Runtime — no Mongoose in proxy.ts
`proxy.ts` runs on Edge Runtime. Never import Mongoose/Node TCP libs there. All DB/rate-limit logic goes in `app/api/` route handlers.

### 4. Rate Limits (Mongoose TTL, no Redis needed)
| Endpoint | Limit | Key |
|---|---|---|
| `POST /api/agreements` | 5 req/min per user ID | `rate_limit:agreements:create:{userId}` |
| `POST /api/agreements/upload` | 10 req/min per IP | `rate_limit:agreements:upload:{ip}` |
| `POST /api/auth/signup` | 5 req/hr per IP | `rate_limit:signup:{ip}` |

### 5. NextAuth Session — user.id augmentation
`types/next-auth.d.ts` extends the session to expose `user.id`. Always read user ID from `session.user.id`, not `session.user.email`.

---

## Development Commands
```bash
npm run dev          # start dev server
npm run build        # production build
npx tsc --noEmit     # type-check without emitting
```

---

## Context Files (`.agents/context/`)
| File | Covers |
|---|---|
| `architecture.md` | Data flow, API structure, AI engine config |
| `rate-limiting.md` | Atomic rate-limit logic, IP resolution, anti-spoofing |
| `ui-components.md` | Dashboard components, design tokens, layout patterns |
| `frontend-flows.md` | Hook contracts, client-side upload/analysis/chat flows |
| `legal-pages.md` | Privacy, Terms, Cookie Settings pages — routes + content scope |
