"use client";

import { useEffect, useState } from "react";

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

export function useAgreementAnalysis(agreement: AgreementData) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  return {
    mounted,
    totalClauses,
    totalObligations,
    totalRights,
    highRisks,
    mediumRisks,
    lowRisks,
    totalRisks,
    allRisksList,
    riskPieData,
    breakdownBarData,
  };
}
