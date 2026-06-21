# UI Components — AgreeWise AI

## Design System
- **Color space**: oklch throughout `globals.css` — do NOT use raw hex/rgb.
- **Sidebar background**: `--sidebar: oklch(0.96 0.005 255)` (light), dark matches slate-900.
- **Primary**: `oklch(0.59 0.25 259)` (blue-indigo).
- **Border radius**: `--radius: 0.75rem`.
- **Fonts**: Geist Sans + Geist Mono (loaded via `next/font/google` in root layout).
- **Component library**: Shadcn/UI in `components/ui/` — use these primitives, do not recreate.

## Dashboard Layout (`app/dashboard/layout.tsx`)
```
SidebarProvider
  DashboardSidebar          ← left nav
  SidebarInset
    <header> sticky h-16    ← SidebarTrigger | AgreeWise label | nav links | Bell | Help | ThemeToggle | Avatar
    <main> flex-1 overflow-y-auto p-4 lg:p-6
      {children}
    ScrollToTop             ← fixed bottom-8 right-8, appears after 300px scroll
```
`DashboardLayout` is a server component (fetches session). `ScrollToTop` + `ThemeToggle` are `"use client"`.

## Dashboard Components (`components/dashboard-components/`)
| Component | Purpose |
|---|---|
| `DashboardSidebar.tsx` | Sidebar with brand header, nav items (Home, Upload, Agreements), collapsible icon mode, Log Out button |
| `DashboardFooter.tsx` | Shared footer: © year + links to /terms, /privacy, /cookie-settings |
| `ScrollToTop.tsx` | Floating ↑ button, listens on `<main>` scroll, fades in after 300px |
| `AgreementsFilterControls.tsx` | Client component — search + status + sort via URL search params |
| `DeleteAgreementButton.tsx` | Client component — confirmation dialog before DELETE /api/agreements/[id] |
| `AgreementAnalysisDashboard.tsx` | Full clause-by-clause analysis view with tabs |
| `AgreementAgentChat.tsx` | AI chat interface for Q&A about a specific agreement |
| `AgreementCard.tsx` | Card used on agreements list |
| `EmptyAgreementsState.tsx` | Empty-state placeholder |
| `PaginationUI.tsx` | URL-param-driven pagination |
| `NavMain.tsx` | Sidebar nav item list primitive |
| `NavUser.tsx` | (Legacy — user dropdown, replaced by Log Out button in DashboardSidebar) |

## Landing Page Components (`components/landing-page-components/`)
`Hero`, `Features`, `HowItWorks`, `Testimonials`, `FAQ`, `FinalCTA`, `Footer`
- `Footer` links to: `/privacy`, `/terms`, `/cookie-settings`, `/contact`

## Root-Level Components
| Component | Notes |
|---|---|
| `Navbar.tsx` | Landing page top nav |
| `ThemeToggle.tsx` | Sun/Moon dropdown — rendered in dashboard header only |
| `CookieConsentBanner.tsx` | Fixed bottom banner, first-visit only, reads/writes `localStorage` |
| `SessionWrapper.tsx` | Wraps app in NextAuth `SessionProvider` |
| `theme-provider.tsx` | Wraps app in `next-themes` ThemeProvider |

## Sidebar Collapse Pattern
The sidebar uses `data-collapsible="icon"` mode. Hide text labels in collapsed state with:
```tsx
<span className="group-data-[collapsible=icon]:hidden">Label</span>
```

## ThemeToggle Placement Rule
`ThemeToggle` **only** exists in the dashboard header (`app/dashboard/layout.tsx`).
It was removed from the root layout (`app/layout.tsx`) to avoid duplication.
