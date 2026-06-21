import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENCODE_API_KEY || "dummy_key",
  baseURL: process.env.OPENCODE_API_BASE_URL || "https://opencode.ai/zen/v1",
});

export async function callOpenCodeZen(prompt: string): Promise<string> {
  const apiKey = process.env.OPENCODE_API_KEY;
  if (!apiKey) {
    throw new Error("OPENCODE_API_KEY is not defined in environment variables.");
  }

  // Inject current runtime environment variables if they were set after compilation
  if (openai.apiKey === "dummy_key") {
    openai.apiKey = apiKey;
  }
  if (process.env.OPENCODE_API_BASE_URL) {
    openai.baseURL = process.env.OPENCODE_API_BASE_URL;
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
    temperature: 0.1,
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Invalid response received from OpenCode Zen API (empty content)");
  }

  return content;
}
