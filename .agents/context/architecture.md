# Architecture — AgreeWise AI

## Data Flow
```
User (Browser)
  → uploads PDF  →  POST /api/agreements/upload  →  pdf-parse-fixed (in-process)
                                                  →  returns { text }
  → submits text →  POST /api/agreements          →  checkRateLimit (Mongoose TTL)
                                                  →  OpenCode Zen API (big-pickle)
                                                  →  JSON analysis saved to MongoDB
                                                  →  returns saved Agreement doc
  → views history → GET /api/agreements/[id]     →  MongoDB lookup (owner-scoped)
  → deletes      → DELETE /api/agreements/[id]   →  MongoDB delete (owner-scoped)
```

## AI Engine (`lib/genai.ts`)
```ts
import OpenAI from "openai";
const client = new OpenAI({
  baseURL: "https://opencode.ai/zen/go/v1",
  apiKey: process.env.OPENCODE_ZEN_API_KEY,
});
// Usage: client.chat.completions.create({ model: "big-pickle", response_format: { type: "json_object" }, ... })
```
- Response is always JSON — parsed and validated before saving.
- The prompt instructs the model to return clauses in the `IAgreement` shape.

## Agreement Schema (`models/agreement.model.ts`)
```ts
IClause {
  clause_title: string
  simplified_text: string
  obligations: string[]
  rights: string[]
  risks: IRisk[]          // { risk_level: "low"|"medium"|"high", risk: string, solution: string }
  tip: string
}
IAgreement {
  userId: ObjectId        // owner — always filter queries by this
  title: string
  clauses: IClause[]
  createdAt: Date
}
```

## User Schema (`models/user.model.ts`)
```ts
{ name: string (default ""), email: string (unique), password: string (bcrypt), role: string, hasCompletedProfile: boolean }
// Pre-save hook hashes password if isModified("password") — registered BEFORE mongoose.model()
```

## API Routes
| Method | Path | Auth | Rate Limit | Action |
|---|---|---|---|---|
| POST | `/api/agreements` | session required | 5/min per userId | AI analyze + save |
| GET | `/api/agreements/[id]` | session required | — | Fetch single |
| DELETE | `/api/agreements/[id]` | session required | — | Delete single |
| POST | `/api/agreements/upload` | none (IP-only) | 10/min per IP | PDF→text extraction |
| POST | `/api/auth/signup` | none | 5/hr per IP | Create user account |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth managed | — | OAuth + Credentials |

## Request Routing (`proxy.ts`)
- Replaces `middleware.ts` in Next.js 16.
- Runs on **Edge Runtime** — no Node.js/Mongoose allowed here.
- Handles auth-wall redirects (unauthenticated users → `/auth/signin`).

## Session Augmentation (`types/next-auth.d.ts`)
NextAuth session is extended to expose `user.id` (MongoDB `_id`). Always use `session.user.id` — not `email` — for owner-scoped DB queries.

## MongoDB Connection (`lib/db/mongoose.ts`)
Caches the connection on a global variable to survive hot-reloads in dev and serverless cold-starts in prod. **Must be called before any Mongoose model operation.**
