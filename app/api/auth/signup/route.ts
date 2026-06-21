import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { User } from "@/models/user.model";
import { checkRateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rateLimitKey = `rate_limit:signup:${ip}`;
    
    // Rate limit: 5 signups per hour (3,600,000 ms) per IP
    const limitResult = await checkRateLimit({
      key: rateLimitKey,
      limit: 5,
      windowMs: 3600 * 1000,
    });

    if (!limitResult.success) {
      return rateLimitResponse(
        limitResult.remaining,
        limitResult.limit,
        limitResult.resetTime
      );
    }

    const body = await req.json();
    const { name, email, password, confirmPassword } = body;

    if (!name || !email || !password || !confirmPassword) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 400 }
      );
    }

    // Rely on User schema's pre-save hook to hash the password
    const newUser = new User({
      name,
      email,
      password,
    });

    await newUser.save();

    return NextResponse.json(
      { message: "User created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: error.message || "Something went wrong during signup" },
      { status: 500 }
    );
  }
}
