# Frontend Flows — AgreeWise AI

## Custom Hooks (`hooks/`)

### `use-agreement-upload.ts`
Controls the upload page flow. Returns: `{ file, status, error, analysisId, handleFileChange, handleUpload }`.
```
handleUpload():
  1. POST /api/agreements/upload  (FormData with PDF)  → { text }
  2. POST /api/agreements         (body: { agreement_text }) → { _id }
  3. Sets analysisId → upload page navigates to analysis view
```
Status states: `"idle" | "uploading" | "analyzing" | "done" | "error"`

### `use-agreement-analysis.ts`
Fetches a saved agreement for display. Returns: `{ agreement, loading, error }`.
```
useEffect → GET /api/agreements/[id] → sets agreement state
```

### `use-agreement-chat.ts`
Manages AI chat Q&A within `AgreementAgentChat`. Returns: `{ messages, input, loading, sendMessage, setInput }`.
- Sends messages to the AI with the full agreement JSON as system context.
- Maintains local `messages` array (not persisted to DB).

### `use-signin-form.ts` / `use-signup-form.ts`
Form state + validation + submission for auth pages.
- `use-signup-form`: calls `POST /api/auth/signup` then `signIn("credentials", ...)`.
- `use-signin-form`: calls `signIn("credentials", { email, password })` from NextAuth.

### `use-mobile.ts`
Returns `isMobile: boolean` — reads `window.innerWidth` with a resize listener.

## Upload Page Flow (`app/dashboard/upload-agreement/page.tsx`)
Client component using `useAgreementUpload`. Three UI states:
1. **Idle/Dropzone**: drag-and-drop PDF zone + feature badges
2. **Processing**: animated progress indicator
3. **Done**: renders `AgreementAnalysisDashboard` inline with the new `analysisId`

## Agreements List Page (`app/dashboard/agreements/page.tsx`)
Server component. Reads URL search params (`search`, `status`, `sort`, `page`) for filtering.
- Fetches all user agreements from MongoDB server-side.
- Passes filtered/paginated slice to the JSX.
- `AgreementsFilterControls` is a client island that updates URL params on input.
- `DeleteAgreementButton` is a client island per row.

## Cookie Consent Flow
```
First visit → CookieConsentBanner appears (1.2s delay)
  Accept All       → localStorage: agreewise_cookie_prefs={all:true}, agreewise_cookie_consent=true
  Necessary Only   → localStorage: agreewise_cookie_prefs={necessary:true, analytics:false, preferences:true}
  Manage Settings  → navigate to /cookie-settings

/cookie-settings page:
  Reads prefs from localStorage on mount
  ToggleSwitch per category (necessary is locked on)
  Save Preferences → writes back to localStorage + sets consent flag
  Accept All / Reject Optional → quick-action buttons
```
No server round-trip — all consent state is `localStorage` only.

## Auth Flow
- **Credentials**: email + bcrypt-verified password → NextAuth JWT session
- **OAuth (Google/GitHub)**: handled by NextAuth providers; `name` field defaults to `""` for OAuth compatibility (no forced name required)
- **Session**: JWT strategy. `session.user.id` = MongoDB `_id` (augmented via `types/next-auth.d.ts`)
- **Route Guard**: `proxy.ts` redirects unauthenticated requests to `/auth/signin`
