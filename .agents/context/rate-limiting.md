# Rate Limiting — AgreeWise AI

## Overview
Mongoose-based TTL rate limiter. No Redis required. Distributed-safe across serverless instances.

## Schema (`models/rate-limit.model.ts`)
```ts
{ key: string (unique), points: number, expireAt: Date }
// TTL index: expireAt with expireAfterSeconds: 0 → MongoDB auto-purges expired docs
```

## Atomic Logic (`lib/rate-limit.ts` — `checkRateLimit`)
```
1. findOneAndUpdate({ key, expireAt: { $gt: now } }, { $inc: { points: 1 } }, { new: true })
   → if found and points > limit: throw 429
2. If null (no active doc): create({ key, points: 1, expireAt: now + windowMs })
3. If create throws E11000 (duplicate key race): retry findOneAndUpdate to increment
```
This pattern is race-condition-safe without transactions.

## Rate Limit Configurations
| Endpoint | Limit | Window | Key Pattern |
|---|---|---|---|
| `POST /api/agreements` | 5 req | 1 min | `rate_limit:agreements:create:{userId}` |
| `POST /api/agreements/upload` | 10 req | 1 min | `rate_limit:agreements:upload:{ip}` |
| `POST /api/auth/signup` | 5 req | 1 hr | `rate_limit:signup:{ip}` |

## IP Resolution (`getClientIp`)
Priority order (most trusted first):
1. `process.env.TRUSTED_IP_HEADER` (if set, e.g. `cf-connecting-ip`)
2. `cf-connecting-ip` (Cloudflare)
3. `x-real-ip` (Vercel/Nginx)
4. `x-client-ip`
5. `x-forwarded-for` (first item only)
6. `127.0.0.1` (dev fallback only)

**Production guard**: if `NODE_ENV === "production"` and no IP resolves → throws an error (blocks header-stripping spoofing attempts).
