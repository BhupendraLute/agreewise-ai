"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date | string;
}

interface RiskItem {
  risk_level: "low" | "medium" | "high";
  risk: string;
  solution: string;
}

interface ClauseItem {
  clause_number: number;
  original_text: string;
  simplified_text: string;
  obligations: string[];
  rights: string[];
  risks: RiskItem[];
  tip: string;
}

interface AgreementData {
  _id: string;
  title: string;
  summary: string;
  category: string;
  agreement_text: string;
  clauses: ClauseItem[];
  chatHistory?: Message[];
}

export function useAgreementChat(agreement: AgreementData) {
  const [messages, setMessages] = useState<Message[]>(() => {
    const hist = agreement.chatHistory || [];
    if (hist.length === 0) {
      return [
        {
          role: "assistant",
          content: `Hello! I'm your AgreeWise AI legal assistant. I've analyzed **${agreement.title || "your agreement"}** and identified ${agreement.clauses.length} clauses. 

How can I help you today? You can:
- Ask freeform questions about liabilities, termination, or terms.
- Click any clause on the right to examine it.
- Use the quick action buttons below.`,
        },
      ];
    }
    return hist;
  });

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedClause, setSelectedClause] = useState<ClauseItem | null>(
    agreement.clauses[0] || null
  );
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    setLoading(true);
    setInputValue("");

    // optimistic user update
    const userMsg: Message = { role: "user", content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch(`/api/agreements/${agreement._id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          selectedClauseIndex: selectedClause?.clause_number || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get reply");

      setMessages(data.chatHistory || []);
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMsg: Message = {
        role: "assistant",
        content: `⚠️ Failed to get AI response: ${err.message || "Please check your network and try again."}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    let promptText = "";
    switch (action) {
      case "liabilities":
        promptText = "What are the major liabilities and warranty clauses in this agreement?";
        break;
      case "risks":
        promptText = "Can you list the high-risk conditions and how I can negotiate them?";
        break;
      case "termination":
        promptText = "Explain the termination policy and any exit penalties in this contract.";
        break;
      case "clause_specific":
        if (selectedClause) {
          promptText = `Explain Clause ${selectedClause.clause_number} in detail. Are there any hidden obligations or risks for me in this specific clause?`;
        }
        break;
      default:
        return;
    }
    handleSendMessage(promptText);
  };

  const getRiskColor = (level: string) => {
    if (level === "high") return "bg-red-500/10 text-red-600 border-red-500/20";
    if (level === "medium") return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
    return "bg-green-500/10 text-green-600 border-green-500/20";
  };

  const filteredClauses = agreement.clauses.filter((c) => {
    if (filter === "all") return true;
    return c.risks.some((r) => r.risk_level === filter);
  });

  return {
    messages,
    inputValue,
    setInputValue,
    loading,
    selectedClause,
    setSelectedClause,
    filter,
    setFilter,
    chatEndRef,
    handleSendMessage,
    handleQuickAction,
    getRiskColor,
    filteredClauses,
  };
}
