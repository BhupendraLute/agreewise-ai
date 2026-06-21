# Project Architecture - Context Snapshot

This document details the core architecture and data flows of the AgreeWise application for future AI agent sessions.

## 1. System Components & Flow
The application follows a standard Next.js 16 App Router structure backed by MongoDB (Mongoose) and OpenCode Zen:

```mermaid
graph TD
  User([Web User]) -->|Upload PDF or Paste Text| Frontend[Next.js App / Client Component]
  Frontend -->|Upload/Analyze Request| RouteHandlers[API Routes /api/agreements/*]
  RouteHandlers -->|Query / Save| Database[(MongoDB Atlas)]
  RouteHandlers -->|Analyze Content| OpenCodeZen[OpenCode Zen API /big-pickle]
```

## 2. Key Modules & Implementations

### A. Database Connection & Models
- **Connection Cache**: `lib/db/mongoose.ts` caches the connection. It must be called prior to executing Mongoose model operations to avoid connection exhaustion in serverless runtimes.
- **User Model (`models/user.model.ts`)**:
  - Contains `name` (optional, default fallback to `""` for OAuth compatibility), `email` (unique), `password` (encrypted), `role`, and `hasCompletedProfile`.
  - Hashing pre-save hook: Encrypts the password using `bcryptjs` on `save()` if `isModified("password")`. **Crucial**: Defined *before* calling `mongoose.model()` to ensure compilation registers the hook.
- **Agreement Model (`models/agreement.model.ts`)**:
  - Groups complex contracts into a structure of `clauses`, where each clause consists of `simplified_text`, `obligations` (string array), `rights` (string array), `risks` (IRisk array containing `risk_level`, `risk`, and `solution`), and a `tip`.

### B. AI Engine (OpenCode Zen)
- **SDK**: Configured using the standard `openai` SDK (`lib/genai.ts`).
- **Base URL**: Set to `https://opencode.ai/zen/go/v1` to point to the OpenCode gateway.
- **Model**: `big-pickle` (used via `"big-pickle"` model parameter in client requests).
- **JSON Formatting**: Injected `"response_format": { "type": "json_object" }` in completions payload to enforce JSON outputs matching our schema.

### C. RESTful API Structure
- **POST `/api/agreements`**: Accepts `agreement_text` raw body and processes it using OpenCode Zen AI to create and save a new simplified agreement.
- **GET `/api/agreements/[id]`**: Retrieves a specific agreement.
- **DELETE `/api/agreements/[id]`**: Deletes a specific agreement.
- **POST `/api/agreements/upload`**: Temporary file upload handler to extract raw text from PDF contracts.

### D. Request Routing (Next.js 16 Proxy)
- Request interception and auth guards are configured in `proxy.ts` (which replaces the deprecated `middleware.ts` in Next.js 16) located in the project root.
