import OpenAI from "openai";

// Initialize OpenAI client pointing to OpenCode Zen API base URL
const apiKey = process.env.OPENCODE_API_KEY!;
if (!apiKey) {
  throw new Error("OPENCODE_API_KEY is not defined in environment variables.");
}
export const openai = new OpenAI({
  apiKey: apiKey,
  baseURL: "https://opencode.ai/zen",
});

/**
 * OpenCode Zen API client helper using the OpenAI-compatible SDK.
 * Invokes the 'big-pickle' model to analyze legal document text.
 */
export async function callOpenCodeZen(prompt: string): Promise<string> {
  if (!process.env.OPENCODE_API_KEY) {
    throw new Error("OPENCODE_API_KEY is not defined in environment variables.");
  }

  // Set the key dynamically on the client if it was initialized as empty
  if (openai.apiKey === "dummy_key") {
    openai.apiKey = process.env.OPENCODE_API_KEY;
  }

  const response = await openai.chat.completions.create({
    model: "big-pickle",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.1, // Low temperature for high precision/JSON structural integrity
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Invalid response received from OpenCode Zen API (empty content)");
  }

  return content;
}
