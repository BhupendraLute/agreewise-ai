"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { AlertTriangle, ShieldCheck, HelpCircle, FileText, ArrowRight, Lightbulb } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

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
  createdAt: string;
}

interface Props {
  agreement: AgreementData;
}

export function AgreementAnalysisDashboard({ agreement }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // Calculate metrics
  const totalClauses = agreement.clauses.length;
  let totalObligations = 0;
  let totalRights = 0;
  let highRisks = 0;
  let mediumRisks = 0;
  let lowRisks = 0;
  const allRisksList: { clauseNum: number; risk: RiskItem }[] = [];

  agreement.clauses.forEach((c) => {
    totalObligations += c.obligations.length;
    totalRights += c.rights.length;
    c.risks.forEach((r) => {
      if (r.risk_level === "high") highRisks++;
      else if (r.risk_level === "medium") mediumRisks++;
      else lowRisks++;

      allRisksList.push({ clauseNum: c.clause_number, risk: r });
    });
  });

  const totalRisks = highRisks + mediumRisks + lowRisks;

  // Chart data
  const riskPieData = [
    { name: "High Risk", value: highRisks, color: "oklch(0.65 0.25 29)" }, // red
    { name: "Medium Risk", value: mediumRisks, color: "oklch(0.79 0.16 75)" }, // amber/yellow
    { name: "Low Risk", value: lowRisks, color: "oklch(0.69 0.17 162)" }, // green
  ].filter((d) => d.value > 0);

  const breakdownBarData = [
    { name: "Obligations", count: totalObligations, fill: "oklch(0.59 0.25 259)" }, // primary blue
    { name: "Rights", count: totalRights, fill: "oklch(0.72 0.14 180)" }, // secondary teal
    { name: "Risks", count: totalRisks, fill: "oklch(0.65 0.25 29)" }, // red
  ];

  return (
    <div className="space-y-8 animate-fade-in duration-200">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border border-border/80 bg-card/50 backdrop-blur-sm shadow-sm transition hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Total Clauses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">{totalClauses}</p>
            <p className="text-xs text-muted-foreground mt-1">Divided for analysis</p>
          </CardContent>
        </Card>

        <Card className="border border-border/80 bg-card/50 backdrop-blur-sm shadow-sm transition hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Severe Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-destructive">{highRisks}</p>
            <p className="text-xs text-muted-foreground mt-1">{mediumRisks} medium risks identified</p>
          </CardContent>
        </Card>

        <Card className="border border-border/80 bg-card/50 backdrop-blur-sm shadow-sm transition hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-secondary" />
              Total Obligations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">{totalObligations}</p>
            <p className="text-xs text-muted-foreground mt-1">Actions you must perform</p>
          </CardContent>
        </Card>

        <Card className="border border-border/80 bg-card/50 backdrop-blur-sm shadow-sm transition hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-primary" />
              Total Rights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tracking-tight text-foreground">{totalRights}</p>
            <p className="text-xs text-muted-foreground mt-1">Benefits granted to you</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Doughnut Chart card */}
        <Card className="border border-border bg-card/30 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Risk Level Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            {riskPieData.length > 0 ? (
              <div className="w-full h-[260px] flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {riskPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: "oklch(0.28 0.02 255)", border: "none", borderRadius: "8px", color: "#fff" }} 
                      itemStyle={{ color: "#fff" }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-extrabold text-foreground">{totalRisks}</span>
                  <span className="text-xs text-muted-foreground font-semibold">Total Risks</span>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <ShieldCheck className="h-12 w-12 text-green-500 mx-auto mb-2" />
                <p className="font-semibold text-base text-foreground">No risks identified!</p>
                <p className="text-sm">This agreement appears to be clean.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bar Chart card */}
        <Card className="border border-border bg-card/30 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Clause Metrics Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="min-h-[300px] flex items-center justify-center">
            <div className="w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdownBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                  <XAxis dataKey="name" stroke="oklch(0.44 0.03 255)" fontSize={12} tickLine={false} />
                  <YAxis stroke="oklch(0.44 0.03 255)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: "rgba(0, 0, 0, 0.05)" }} 
                    contentStyle={{ background: "oklch(0.28 0.02 255)", border: "none", borderRadius: "8px", color: "#fff" }} 
                    itemStyle={{ color: "#fff" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {breakdownBarData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Identified Risks & Solutions List */}
      {allRisksList.length > 0 && (
        <Card className="border border-border bg-card/40 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Identified Risks & Solutions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm mb-4">
              Here are the key risks flagged in the contract clauses along with recommended negotiation advice.
            </p>
            <Accordion type="single" collapsible className="space-y-3">
              {allRisksList.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  value={`risk-${idx}`}
                  className="border border-border/80 rounded-xl px-4 py-1 bg-card/25 hover:bg-card/45 transition"
                >
                  <AccordionTrigger className="hover:no-underline py-3 cursor-pointer">
                    <div className="flex items-center gap-3 text-left">
                      <span
                        className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          item.risk.risk_level === "high"
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : item.risk.risk_level === "medium"
                            ? "bg-yellow-500/10 text-yellow-600 border border-yellow-500/20"
                            : "bg-green-500/10 text-green-600 border border-green-500/20"
                        }`}
                      >
                        {item.risk.risk_level}
                      </span>
                      <span className="font-semibold text-foreground text-sm md:text-base">
                        Clause {item.clauseNum} - {item.risk.risk.substring(0, 75)}
                        {item.risk.risk.length > 75 ? "..." : ""}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4 space-y-3 text-sm text-foreground">
                    <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
                      <h4 className="font-bold text-foreground mb-1">Risk Detail:</h4>
                      <p className="text-muted-foreground">{item.risk.risk}</p>
                    </div>
                    <div className="bg-green-500/10 p-3 rounded-lg border border-green-500/20 flex gap-2">
                      <Lightbulb className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-green-700 mb-1">Suggested Compromise / Solution:</h4>
                        <p className="text-green-800/90">{item.risk.solution}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      {/* Raw document container */}
      <Card className="border border-border bg-card/40 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Executive Highlights & Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
            <p className="text-foreground font-medium mb-1">AI Category Classification</p>
            <p className="text-2xl font-extrabold text-primary">{agreement.category || "General Contract"}</p>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border shadow-inner">
            <h4 className="font-bold text-foreground mb-2 flex items-center gap-1.5 text-base">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              AgreeWise Synthesis
            </h4>
            <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{agreement.summary}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
