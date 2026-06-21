import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { Agreement } from "@/models/agreement.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { callOpenCodeZen } from "@/lib/genai";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized request. Please sign in." },
        { status: 401 }
      );
    }

    const { message, selectedClauseIndex } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please provide a message." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Fetch the agreement
    const agreement = await Agreement.findById(id);
    if (!agreement) {
      return NextResponse.json(
        { error: "Agreement not found." },
        { status: 404 }
      );
    }

    // Verify ownership
    if (agreement.user.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized. You do not own this agreement." },
        { status: 403 }
      );
    }

    // If chatHistory is not initialized, fallback to empty array
    if (!agreement.chatHistory) {
      agreement.chatHistory = [];
    }

    // Append user message
    agreement.chatHistory.push({
      role: "user",
      content: message,
      timestamp: new Date(),
    });

    // Build context
    const clausesContext = agreement.clauses
      .map((c: any) => {
        return `Clause ${c.clause_number}:\nOriginal: ${c.original_text}\nSimplified: ${c.simplified_text}\nObligations: ${c.obligations.join("; ")}\nRights: ${c.rights.join("; ")}\nRisks: ${c.risks.map((r: any) => `${r.risk} (Level: ${r.risk_level}) -> Sol: ${r.solution}`).join("; ")}\nTip: ${c.tip}`;
      })
      .join("\n\n");

    let specificClausePrompt = "";
    if (selectedClauseIndex !== undefined && selectedClauseIndex !== null) {
      const idx = Number(selectedClauseIndex);
      const clause = agreement.clauses.find((c: any) => c.clause_number === idx);
      if (clause) {
        specificClausePrompt = `\nNOTE: The user is currently highlighting and focusing on Clause ${clause.clause_number}:\n"${clause.original_text}"\nUse this context to address their query specifically if it relates to this section.`;
      }
    }

    const recentHistory = agreement.chatHistory
      .slice(-10) // last 10 messages for context
      .map((m: any) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n");

    const prompt = `
You are a highly knowledgeable and friendly AI Legal Guide for AgreeWise. Your goal is to explain complex contract terms in plain language, answer questions, point out obligations/risks, and offer negotiation tips.

Agreement Title: ${agreement.title}
Agreement Summary: ${agreement.summary}
Agreement Category: ${agreement.category}

Agreement Clauses Context:
"""
${clausesContext}
"""
${specificClausePrompt}

Recent Conversation History:
"""
${recentHistory}
"""

Return ONLY a valid JSON object matching this schema:
{
  "reply": "Your professional, helpful, markdown-formatted answer"
}

Guidelines for reply:
- Keep the language simple, direct, and empathetic.
- Use bullet points or bold text where appropriate for readability.
- Refer back to specific clauses by number (e.g. "Under Clause 4...") to anchor your advice.
- Do not provide formal legal representation, and maintain a helpful guiding tone.
- Do not output anything other than the JSON object.
`;

    // Call LLM
    const responseText = await callOpenCodeZen(prompt);
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch (e) {
      console.error("Failed to parse AI response:", responseText);
      // Fallback in case LLM outputs plain text instead of requested JSON schema
      parsedResponse = { reply: responseText };
    }

    const reply = parsedResponse.reply || "I'm sorry, I couldn't formulate a proper response. Please try asking in a different way.";

    // Save assistant message
    agreement.chatHistory.push({
      role: "assistant",
      content: reply,
      timestamp: new Date(),
    });

    await agreement.save();

    return NextResponse.json({
      chatHistory: agreement.chatHistory,
    });
  } catch (error: any) {
    console.error("Error in agreement chat API:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process chat response." },
      { status: 500 }
    );
  }
}
