import { NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import { extractTextFromPdf } from "@/helpers/get-pdf-text";
import { checkRateLimit, rateLimitResponse, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimitKey = `rate_limit:agreements:upload:${ip}`;

  // Rate limit: 10 uploads per minute (60,000 ms) per IP
  const limitResult = await checkRateLimit({
    key: rateLimitKey,
    limit: 10,
    windowMs: 60 * 1000,
  });

  if (!limitResult.success) {
    return rateLimitResponse(
      limitResult.remaining,
      limitResult.limit,
      limitResult.resetTime
    );
  }

  let filePath: string | null = null;
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Save uploaded file to /tmp 
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const tempDir = os.tmpdir() || ("/tmp");
    filePath = path.join(tempDir, `${Date.now()}-${file.name}`);
    fs.writeFileSync(filePath, buffer);

    // Extract text
    let text: string | null = null;
    try {
      text = await extractTextFromPdf(filePath);
    } catch (err) {
      console.warn("pdf-parse failed", err);
      return NextResponse.json(
        { error: "Failed to extract text" },
        { status: 422 }
      );
    }

    if (!text) {
      return NextResponse.json(
        { error: "Failed to extract text" },
        { status: 422 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Error in /api/agreements/upload:", error);
    return NextResponse.json(
      { error: "Failed to process PDF, please try again" },
      { status: 500 }
    );
  } finally {
    // Cleanup temp file
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn("Failed to delete temp file:", filePath, err);
      }
    }
  }
}
