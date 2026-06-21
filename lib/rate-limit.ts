import { connectToDatabase } from "@/lib/db/mongoose";
import { RateLimit } from "@/models/rate-limit.model";
import { NextResponse } from "next/server";

export function getClientIp(req: Request): string {
  // If a specific header is configured as trusted, use it exclusively
  const trustedHeader = process.env.TRUSTED_IP_HEADER;
  if (trustedHeader) {
    const value = req.headers.get(trustedHeader);
    if (value) {
      const parts = value.split(",");
      return parts[0].trim();
    }
  }

  // Check common proxy headers in a secure order.
  // cf-connecting-ip (Cloudflare) and x-real-ip (Vercel/Nginx) are highly secure
  // as they are typically rewritten by the hosting platform gateway.
  const headers = [
    "cf-connecting-ip",
    "x-real-ip",
    "x-client-ip",
    "x-forwarded-for",
  ];

  for (const headerName of headers) {
    const value = req.headers.get(headerName);
    if (value) {
      const parts = value.split(",");
      const ip = parts[0].trim();
      if (ip) return ip;
    }
  }

  const nextReq = req as any;
  if (nextReq.ip) {
    return nextReq.ip;
  }

  // In production, throw an error if the client IP cannot be verified to prevent rate-limiting bypass/spoofing
  if (process.env.NODE_ENV === "production") {
    throw new Error("Unable to resolve client IP address");
  }

  return "127.0.0.1";
}

interface RateLimitConfig {
  key: string;
  limit: number;
  windowMs: number;
}

export async function checkRateLimit({ key, limit, windowMs }: RateLimitConfig) {
  await connectToDatabase();
  const now = new Date();

  // Try to update an existing, non-expired rate limit record
  let record = await RateLimit.findOneAndUpdate(
    { key, expireAt: { $gt: now } },
    { $inc: { points: 1 } },
    { new: true }
  );

  if (!record) {
    try {
      // If it doesn't exist or is expired, create a new one
      record = await RateLimit.create({
        key,
        points: 1,
        expireAt: new Date(Date.now() + windowMs),
      });
    } catch (err: any) {
      // In case of a race condition where a concurrent request creates it,
      // catch the duplicate key error and increment the newly created record.
      record = await RateLimit.findOneAndUpdate(
        { key, expireAt: { $gt: now } },
        { $inc: { points: 1 } },
        { new: true }
      );
    }
  }

  const points = record ? record.points : 1;
  const isBlocked = points > limit;
  const resetTime = record ? record.expireAt : new Date(Date.now() + windowMs);

  return {
    success: !isBlocked,
    limit,
    remaining: Math.max(0, limit - points),
    resetTime,
  };
}

export function rateLimitResponse(remaining: number, limit: number, resetTime: Date) {
  const retryAfterMs = resetTime.getTime() - Date.now();
  const retryAfterSec = Math.max(1, Math.ceil(retryAfterMs / 1000));

  return NextResponse.json(
    {
      error: "Too many requests. Please try again later.",
      retryAfter: retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": limit.toString(),
        "X-RateLimit-Remaining": remaining.toString(),
        "X-RateLimit-Reset": Math.ceil(resetTime.getTime() / 1000).toString(),
        "Retry-After": retryAfterSec.toString(),
      },
    }
  );
}
