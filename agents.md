# AI Agent Handbook - AgreeWise AI

Welcome! This document provides context, architectural patterns, and instructions for AI agents working on this project.

## 🚀 Project Overview
AgreeWise is a Next.js web application designed to simplify complex legal documents (like rental agreements, loan contracts, and terms of service) into plain language. It uses generative AI to break down legal clauses into:
1. **Simplified Descriptions**
2. **Obligations** (duties imposed)
3. **Rights** (benefits granted)
4. **Risks** (downsides, with suggested solutions)
5. **Actionable Tips**

---

## 🛠️ Technology Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: TailwindCSS 4, Shadcn/UI, Framer Motion
- **Database**: MongoDB via Mongoose
- **Authentication**: NextAuth (Credentials + Google/GitHub OAuth)
- **AI Gateway**: OpenCode Zen API (using the `big-pickle` model via the `openai` SDK)
- **PDF Extraction**: `pdf-parse-fixed`

---

## 📂 Core Folder Structure
```text
├── app/
│   ├── (auth)/               # Signup and Sign-in page routes
│   ├── api/                  # Backend route handlers
│   │   ├── agreements/       # CRUD operations & PDF upload for agreements
│   │   │   ├── [id]/         # GET and DELETE operations for a single agreement
│   │   │   └── upload/       # PDF parsing upload route
│   │   └── auth/             # NextAuth endpoints & manual Signup endpoint
│   ├── dashboard/            # User dashboard layouts and panels
│   ├── globals.css           # Global Tailwind 4 styles
│   ├── layout.tsx            # Global layout wrapper
│   └── page.tsx              # Home / Landing page
├── components/               # Shared React UI components
├── helpers/                  # Utilities (e.g. PDF parsing helpers)
├── lib/                      # Core configs & client instances
│   ├── db/                   # MongoDB connection management
│   ├── genai.ts              # OpenCode Zen client wrapper (OpenAI SDK)
│   └── rate-limit.ts         # Mongoose-based rate limiting helper
├── models/                   # Mongoose collection models
│   ├── agreement.model.ts    # Agreement schema
│   ├── rate-limit.model.ts   # Rate Limit schema
│   └── user.model.ts         # User schema
└── agents.md                 # This coordination guide
```

---

## 🧩 Architectural Decisions & Constraints

### 1. Database Connection Cache
Next.js serverless functions spin up and down frequently. To prevent exhausting database connections, MongoDB connections are cached in `lib/db/mongoose.ts`. Always import `connectToDatabase` from this module before querying mongoose models in API routes or Server Actions.

### 2. Mongoose Compilation Hook Sequence
When defining hooks (e.g., password encryption pre-save hooks), **always register the hook on the schema before compiling the model** via `mongoose.model()`. Compiling first will cause the model to ignore any subsequently registered hooks.
*Example:*
```ts
const UserSchema = new Schema({ ... });
UserSchema.pre("save", async function(next) { ... }); // Define first
export const User = models.User || model("User", UserSchema); // Compile last
```

### 3. Middleware Edge Runtime Limitation (Next.js 16 Proxy)
Next.js 16 uses `proxy.ts` in the root of the project to handle request proxying and redirection (replacing the legacy `middleware.ts`). It runs on the Edge Runtime. Mongoose and other TCP-based Node.js libraries are **not compatible** with the Edge Runtime. Any rate limiting or database access must be performed inside route handlers (`app/api/`) or Server Actions rather than in the root `proxy.ts`.

### 4. Rate Limiting Strategy
We implement a Mongoose-based rate limiting utility (`lib/rate-limit.ts`) backed by a dedicated `RateLimit` collection with a TTL index on `expireAt`. This ensures distributed compatibility across serverless functions without needing an external Redis instance.
- `/api/agreements` (POST): 5 requests/minute per user
- `/api/agreements/upload`: 10 requests/minute per IP
- `/api/auth/signup`: 5 requests/hour per IP

---

## ⚡ Development & Verification Commands
- Run development server: `npm run dev`
- Build production bundle: `npm run build`
- Verify typescript types: `npx tsc --noEmit`
