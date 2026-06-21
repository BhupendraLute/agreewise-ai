# Legal Pages — AgreeWise AI

## Routes & Files
| Route | File | Type |
|---|---|---|
| `/privacy` | `app/privacy/page.tsx` | Server component |
| `/terms` | `app/terms/page.tsx` | Server component |
| `/cookie-settings` | `app/cookie-settings/page.tsx` | `"use client"` (interactive toggles) |

All three pages use `Navbar` + `Footer` (landing page footer, not DashboardFooter).

## Privacy Policy (`/privacy`) — 6 sections
1. **Information We Collect**: account data (name/email/bcrypt password), document text (PDF→text in-memory only, AI analysis stored in MongoDB), IP + timestamps (rate-limit TTL only)
2. **How We Use It**: OpenCode Zen API processes text per-request only; no marketing emails; IP used for rate limits only
3. **Data Security**: TLS in transit, MongoDB Atlas encryption at rest, bcrypt passwords, NextAuth session scoping
4. **Cookies & Tracking**: NextAuth session cookie (required), localStorage for preferences, NO third-party analytics/tracking pixels
5. **Your Rights**: delete analyses from dashboard, account deletion via email request (30 days), corrections via OAuth provider
6. **Contact**: privacy@agreewise.ai

**Key accurate facts** (do not contradict):
- PDF binary is never stored — only extracted text is sent to AI
- Third-party processors: MongoDB Atlas, OpenCode Zen API, Google/GitHub OAuth, pdf-parse-fixed (local)
- No analytics tools are implemented. Do not add claims about analytics collection.

## Terms of Service (`/terms`) — 9 sections
1. Acceptance of Terms
2. Description of Service — PDF upload → text extraction → OpenCode Zen AI → structured analysis
3. Disclaimer — AI output is NOT legal advice (amber-styled warning card)
4. User Responsibilities (bullet list)
5. **Fair Use & Rate Limits** — 5 analyses/min, 10 uploads/min, 5 signups/hr per IP
6. Intellectual Property
7. Limitation of Liability (amber-styled warning card)
8. Account Termination
9. Changes to Terms

## Cookie Settings (`/cookie-settings`) — 3 categories only
| id | Label | Required | Details |
|---|---|---|---|
| `necessary` | Strictly Necessary | ✅ locked | `next-auth.session-token`, `next-auth.csrf-token`, `agreewise_cookie_consent` |
| `analytics` | Error & Performance Monitoring | optional | JS error reporting, API response times, upload success/failure rates |
| `preferences` | Functionality & Preferences | optional | Dark/light theme (next-themes), sidebar state, `agreewise_cookie_prefs` |

**Do NOT add a Marketing/Targeting category** — no ad tracking, A/B testing, or referral tracking exists in this project.

## Cookie Consent Banner (`components/CookieConsentBanner.tsx`)
- Appears 1.2s after first visit if `localStorage.agreewise_cookie_consent` is not set
- Buttons: Accept All, Necessary Only, Manage Settings (→ `/cookie-settings`)
- Writes to `localStorage`: `agreewise_cookie_prefs` (JSON) + `agreewise_cookie_consent = "true"`

## Footer Links
Both `Footer` (landing) and `DashboardFooter` (dashboard) link to all three legal pages.
`Footer` links: `/privacy`, `/terms`, `/cookie-settings`, `/contact`
`DashboardFooter` links: `/terms`, `/privacy`, `/cookie-settings`
