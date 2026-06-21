"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Send,
  Loader2,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  User,
  Bot,
  HelpCircle,
  Bookmark,
  FileCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

interface Props {
  agreement: AgreementData;
}

function formatMarkdownText(text: string) {
  if (!text) return "";

  const lines = text.split("\n");

  return lines.map((line, lineIdx) => {
    let currentLine = line;

    // Check for markdown headers (e.g. # Header, ## Header, etc.)
    const trimmed = currentLine.trim();
    const headerMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const headerContent = headerMatch[2];

      const parts = headerContent.split("**");
      const renderedParts = parts.map((part, partIdx) => {
        if (partIdx % 2 === 1) {
          return <strong key={partIdx} className="font-semibold text-foreground">{part}</strong>;
        }
        return part;
      });

      if (level === 1) {
        return <h1 key={lineIdx} className="text-xl font-bold mt-4 mb-2 text-foreground border-b border-border pb-1">{renderedParts}</h1>;
      }
      if (level === 2) {
        return <h2 key={lineIdx} className="text-lg font-bold mt-3 mb-2 text-foreground">{renderedParts}</h2>;
      }
      return <h3 key={lineIdx} className="text-sm font-semibold mt-3 mb-1 text-foreground uppercase tracking-wide">{renderedParts}</h3>;
    }

    const isBullet = currentLine.trim().startsWith("- ") || currentLine.trim().startsWith("* ");

    if (isBullet) {
      currentLine = currentLine.trim().replace(/^[-*]\s+/, "");
    }

    // Split by ** to find bold parts
    const parts = currentLine.split("**");
    const renderedParts = parts.map((part, partIdx) => {
      if (partIdx % 2 === 1) {
        return <strong key={partIdx} className="font-semibold text-foreground">{part}</strong>;
      }
      return part;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex gap-2 pl-2 my-1 items-start">
          <span className="text-primary font-bold mt-1 text-xs shrink-0">•</span>
          <span className="leading-relaxed text-sm text-foreground">{renderedParts}</span>
        </div>
      );
    }

    if (currentLine.trim() === "") {
      return <div key={lineIdx} className="h-2" />;
    }

    return (
      <p key={lineIdx} className="leading-relaxed text-sm text-foreground">
        {renderedParts}
      </p>
    );
  });
}

export function AgreementAgentChat({ agreement }: Props) {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[78vh] items-stretch">
      {/* LEFT PANE: Agentic Chat UI */}
      <div className="lg:col-span-7 flex flex-col border border-border rounded-2xl bg-card/45 backdrop-blur-sm overflow-hidden h-full">
        {/* Chat Header */}
        <div className="p-4 border-b border-border/80 bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-bold text-foreground text-sm">AgreeWise Assistant</h3>
              <p className="text-xs text-muted-foreground">Ask anything about this document</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs border-primary/25 bg-primary/5 text-primary flex gap-1">
            <Sparkles className="h-3 w-3" /> Agent Mode
          </Badge>
        </div>

        {/* Scrollable Chat History */}
        <div className="flex-1 p-4 overflow-y-auto h-[420px] scrollbar-thin">
          <div className="space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex gap-3 max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground rounded-tr-none"
                    : "bg-muted/40 text-foreground border border-border/50 rounded-tl-none"
                )}
              >
                <div className="shrink-0 mt-0.5">
                  {m.role === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="w-full space-y-1">{formatMarkdownText(m.content)}</div>
              </div>
            ))}

            {loading && (
              <div className="bg-muted/40 border border-border/50 text-foreground max-w-[85%] rounded-2xl rounded-tl-none p-4 text-sm flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-muted-foreground animate-pulse">AgreeWise AI is analyzing...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Panel with Quick Chips */}
        <div className="p-4 border-t border-border bg-muted/10 space-y-3">
          {/* Quick actions row */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickAction("liabilities")}
              className="text-xs font-medium cursor-pointer"
            >
              Liabilities
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickAction("risks")}
              className="text-xs font-medium cursor-pointer"
            >
              Risks
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickAction("termination")}
              className="text-xs font-medium cursor-pointer"
            >
              Termination
            </Button>
            {selectedClause && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction("clause_specific")}
                className="text-xs font-medium border-primary/20 text-primary bg-primary/5 hover:bg-primary/10 cursor-pointer"
              >
                Analyze Clause {selectedClause.clause_number}
              </Button>
            )}
          </div>

          {/* Form input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex gap-2"
          >
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                selectedClause
                  ? `Ask about Clause ${selectedClause.clause_number} or the agreement...`
                  : "Ask about this agreement..."
              }
              disabled={loading}
              className="flex-1 bg-background"
            />
            <Button type="submit" disabled={loading || !inputValue.trim()} size="icon" className="cursor-pointer shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* RIGHT PANE: Real-time Clause Guide */}
      <div className="lg:col-span-5 flex flex-col border border-border rounded-2xl bg-card/45 backdrop-blur-sm overflow-hidden h-full">
        {/* Filters Header */}
        <div className="p-4 border-b border-border/80 bg-muted/20 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <Bookmark className="h-4 w-4 text-primary" /> Real-time Clause Guide
            </h3>
            <span className="text-xs text-muted-foreground">{filteredClauses.length} items</span>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {(["all", "high", "medium", "low"] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilter(lvl)}
                className={cn(
                  "text-xs font-semibold px-2 py-1 rounded transition border cursor-pointer capitalize",
                  filter === lvl
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:bg-muted"
                )}
              >
                {lvl === "all" ? "All Clauses" : `${lvl} risk`}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic split between Clause Selection and Details */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedClause ? (
            /* Selected Clause Detail View */
            <div className="flex-1 p-4 overflow-y-auto scrollbar-thin">
              <div className="space-y-5">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-xs text-muted-foreground font-semibold">SELECTED CLAUSE</span>
                    <h4 className="text-lg font-bold text-foreground">Clause {selectedClause.clause_number}</h4>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedClause(null)}
                    className="text-xs text-primary font-semibold hover:bg-transparent p-0 cursor-pointer"
                  >
                    ← Back to List
                  </Button>
                </div>

                <div className="space-y-4">
                  {/* Original Text */}
                  <div className="p-3 bg-muted/30 border border-border/60 rounded-xl">
                    <p className="text-xs text-muted-foreground font-bold mb-1 uppercase tracking-wider">Original Text</p>
                    <p className="text-sm text-foreground italic leading-relaxed">"{selectedClause.original_text}"</p>
                  </div>

                  {/* Simple Explanation */}
                  <div className="p-3 bg-primary/5 border border-primary/10 rounded-xl">
                    <p className="text-xs text-primary font-bold mb-1 uppercase tracking-wider">Simplified</p>
                    <p className="text-sm text-foreground leading-relaxed">{selectedClause.simplified_text}</p>
                  </div>

                  {/* Obligations */}
                  {selectedClause.obligations.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center gap-1">
                        <FileCheck className="h-3.5 w-3.5 text-secondary" /> Obligations (Duties)
                      </p>
                      <ul className="list-disc pl-5 text-sm text-foreground space-y-1">
                        {selectedClause.obligations.map((o, idx) => (
                          <li key={idx}>{o}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Rights */}
                  {selectedClause.rights.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center gap-1">
                        <HelpCircle className="h-3.5 w-3.5 text-primary" /> Rights (Benefits)
                      </p>
                      <ul className="list-disc pl-5 text-sm text-foreground space-y-1">
                        {selectedClause.rights.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Risks */}
                  {selectedClause.risks.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center gap-1">
                        <ShieldAlert className="h-3.5 w-3.5 text-destructive" /> Risks & Liabilities
                      </p>
                      <div className="space-y-2.5">
                        {selectedClause.risks.map((risk, idx) => (
                          <div key={idx} className="border border-border/80 rounded-xl p-3 bg-card space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge className={getRiskColor(risk.risk_level)} variant="outline">
                                {risk.risk_level} risk
                              </Badge>
                              <span className="font-bold text-xs text-foreground">Risk identified:</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{risk.risk}</p>
                            <div className="text-xs border-t border-border pt-1.5 text-foreground">
                              <span className="font-semibold text-green-600 block mb-0.5">Solution:</span>
                              {risk.solution}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tip */}
                  {selectedClause.tip && (
                    <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-800 rounded-xl">
                      <span className="font-bold text-xs block mb-1 uppercase tracking-wider">Negotiation Tip</span>
                      <p className="text-sm leading-relaxed">{selectedClause.tip}</p>
                    </div>
                  )}

                  {/* Action link */}
                  <Button
                    onClick={() => handleQuickAction("clause_specific")}
                    className="w-full flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    Analyze with Chat Agent <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Clause List View */
            <div className="flex-1 p-4 overflow-y-auto scrollbar-thin">
              {filteredClauses.length > 0 ? (
                <div className="space-y-3">
                  {filteredClauses.map((c) => {
                    const highestRisk = c.risks.reduce((max, r) => {
                      if (r.risk_level === "high") return "high";
                      if (r.risk_level === "medium" && max !== "high") return "medium";
                      return max;
                    }, "low" as "low" | "medium" | "high");

                    return (
                      <div
                        key={c.clause_number}
                        onClick={() => setSelectedClause(c)}
                        className="p-4 border border-border/80 rounded-xl bg-card/60 hover:bg-card hover:border-primary/40 cursor-pointer shadow-sm transition group"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <span className="font-extrabold text-sm text-foreground">Clause {c.clause_number}</span>
                          <div className="flex items-center gap-1.5">
                            {c.risks.length > 0 && (
                              <Badge className={getRiskColor(highestRisk)} variant="outline">
                                {highestRisk} risk
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {c.original_text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="font-semibold text-sm">No clauses found matching filter</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
