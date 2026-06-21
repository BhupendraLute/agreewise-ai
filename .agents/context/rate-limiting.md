# Rate Limiting & IP Security - Context Snapshot

This document details the custom Mongoose-based rate-limiting implementation and IP resolution security.

## 1. Rate Limiting System (`lib/rate-limit.ts`)
The rate limiter runs on MongoDB/Mongoose. This approach provides distributed, serverless-compatible rate-limiting without needing an external Redis container.

### Schema & TTL Index (`models/rate-limit.model.ts`)
- **Collection**: `ratelimits`
- **Fields**:
  - `key` (string, unique): Uniquely identifies the client bucket (e.g. `rate_limit:agreements:upload:${ip}`).
  - `points` (number): Tracks current request counts.
  - `expireAt` (Date): Represents the end of the current window.
- **TTL Index**: A Mongoose TTL index is set on `expireAt` with `expireAfterSeconds: 0`. This allows MongoDB to automatically purge expired records in the background.

### Atomic Concurrency Logic (`checkRateLimit`)
To avoid race conditions and ensure accurate counts under parallel requests, the system utilizes atomic updates:
1. First, it tries to increment `points` on an existing, unexpired document using `findOneAndUpdate`:
   `RateLimit.findOneAndUpdate({ key, expireAt: { $gt: now } }, { $inc: { points: 1 } })`
2. If this returns null (no active document found, or it expired), it inserts a new document:
   `RateLimit.create({ key, points: 1, expireAt: new Date(Date.now() + windowMs) })`
3. If the creation throws a duplicate key error (meaning another parallel request created it in the fraction of a second in-between), the catch block runs a secondary `findOneAndUpdate` to increment the freshly created document.

---

## 2. IP Resolution & Security (`getClientIp`)
A major vulnerability in rate-limiters is IP spoofing (where clients set arbitrary headers like `X-Forwarded-For` to bypass limits). To prevent this, the `getClientIp` helper implements the following:

- **Configurable Trusted Header**: Check `process.env.TRUSTED_IP_HEADER` first. If set (e.g. `TRUSTED_IP_HEADER=cf-connecting-ip`), only that header is trusted.
- **Platform Secure Headers**: Prioritize headers injected by secure cloud gateways:
  1. `cf-connecting-ip` (Cloudflare)
  2. `x-real-ip` (Vercel / Nginx)
  3. `x-client-ip`
  4. `x-forwarded-for` (Standard list - takes the first item)
- **Anti-Bypass in Production**: If the project is running in production (`NODE_ENV === "production"`) and no IP can be resolved, **it throws an error** rather than returning `127.0.0.1`. This blocks request spoofing attempts that strip all headers.
- **Local Fallback**: Returns `127.0.0.1` as a default only in local development.

---

## 3. Rate Limit Integrations & Configurations
- **`/api/auth/signup`**: 5 requests per hour per IP.
  - Key format: `rate_limit:signup:${ip}`
- **`/api/agreements/upload`**: 10 requests per minute per IP.
  - Key format: `rate_limit:agreements:upload:${ip}`
- **`/api/agreements` (create)**: 5 requests per minute per user.
  - Key format: `rate_limit:agreements:create:${session.user.id}`
