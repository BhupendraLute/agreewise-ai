import Navbar from "@/components/Navbar";
import Footer from "@/components/landing-page-components/Footer";
import { FileText, Users, AlertTriangle, Scale, Gauge, Ban, RefreshCcw, Mail } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — AgreeWise AI",
  description:
    "Read the AgreeWise AI Terms of Service. By using our platform, you agree to these terms governing your access and use of our legal document analysis service.",
};

const sections = [
  {
    icon: FileText,
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using AgreeWise AI (the \"Service\"), you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, you may not access or use the Service. These terms apply to all visitors, users, and others who access the Service.",
  },
  {
    icon: Users,
    title: "2. Description of Service",
    content:
      "AgreeWise AI is an AI-powered legal document analysis platform. Users upload PDF legal documents — such as rental agreements, loan contracts, and employment contracts — and our platform extracts the text, sends it to the OpenCode Zen AI service, and returns a structured analysis that includes simplified descriptions, identified clauses, obligations, rights, risks (with risk levels), and actionable tips. The output is for informational purposes only and does not constitute legal advice.",
  },
  {
    icon: AlertTriangle,
    title: "3. Disclaimer — Not Legal Advice",
    content:
      "THE ANALYSIS PROVIDED BY AGREEWISE AI IS FOR INFORMATIONAL PURPOSES ONLY AND DOES NOT CONSTITUTE LEGAL ADVICE. We are not a law firm and our Service is not a substitute for advice from a qualified attorney. Always consult a licensed legal professional before signing any legal agreement. AgreeWise AI makes no representation or warranty that the AI-generated analysis is complete, accurate, or applicable to your specific situation.",
    isWarning: true,
  },
  {
    icon: Scale,
    title: "4. User Responsibilities",
    content:
      "You agree to use the Service only for lawful purposes. You must not upload documents you do not own or have the right to analyze. You are responsible for maintaining the confidentiality of your account credentials. You must not attempt to reverse-engineer, scrape, or abuse the Service's APIs. You agree not to upload documents containing sensitive third-party personal data without appropriate authorisation.",
    isList: [
      "Use the Service only for lawful purposes",
      "Only upload documents you own or have explicit rights to analyze",
      "Keep your account credentials confidential and not share them",
      "Not attempt to reverse-engineer, scrape, or circumvent rate limits",
      "Not upload documents containing sensitive third-party personal data without authorisation",
      "Not use the Service to process documents for any illegal activity",
    ],
  },
  {
    icon: Gauge,
    title: "5. Fair Use & Rate Limits",
    content:
      "To ensure platform stability and fair access for all users, the Service enforces the following per-account limits: document analyses are limited to 5 requests per minute; PDF uploads are limited to 10 requests per minute; and account creation is limited to 5 registrations per hour per IP address. Repeated or automated abuse of these limits may result in temporary suspension or permanent termination of your account. These limits are subject to change as the platform scales.",
  },
  {
    icon: Ban,
    title: "6. Intellectual Property",
    content:
      "The AgreeWise AI platform, including its design, code, and AI-generated analysis structure, is the exclusive property of AgreeWise and its licensors. You retain all rights to the documents you upload. You grant us a limited, non-exclusive licence to process your documents solely for the purpose of providing the Service to you. We do not claim ownership over your uploaded documents or the resulting analyses.",
  },
  {
    icon: RefreshCcw,
    title: "7. Limitation of Liability",
    content:
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, AGREEWISE AI SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, OR GOODWILL, ARISING OUT OF YOUR USE OF OR INABILITY TO USE THE SERVICE. OUR TOTAL LIABILITY FOR ANY CLAIMS UNDER THESE TERMS SHALL NOT EXCEED THE AMOUNT YOU PAID TO US IN THE THREE MONTHS PRECEDING THE CLAIM.",
    isWarning: true,
  },
  {
    icon: RefreshCcw,
    title: "8. Account Termination",
    content:
      "We reserve the right to suspend or terminate your account at any time if we believe you have violated these Terms of Service, engaged in fraudulent activity, or used the Service in a way that could harm other users or the platform. You may delete your account at any time from your account settings. Upon termination, all associated data will be permanently deleted within 30 days.",
  },
  {
    icon: Mail,
    title: "9. Changes to Terms",
    content:
      "We reserve the right to modify these Terms at any time. Your continued use of the Service after changes take effect constitutes your acceptance of the updated Terms. The latest version will always be available at this URL.",
  },
];

export default function TermsPage() {
  return (
    <div className="w-full mx-auto max-w-[1440px]">
      <Navbar />
      <main className="bg-background">
        {/* Hero */}
        <section className="relative py-20 px-6 md:px-12 lg:px-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-violet-50/20 to-indigo-50/10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pointer-events-none" />
          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-sm font-semibold mb-6">
              <Scale className="h-4 w-4" />
              Legal Document
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              Terms of Service
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Please read these terms carefully before using AgreeWise AI. They
              govern your access to and use of our platform and services.
            </p>
            <p className="mt-4 text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
              Last updated: June 21, 2025 · Effective immediately
            </p>
          </div>
        </section>

        {/* Sections */}
        <section className="py-16 px-6 md:px-12 lg:px-24">
          <div className="max-w-4xl mx-auto space-y-6">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className={`rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 ${section.isWarning
                    ? "border-amber-200 dark:border-amber-800/50 bg-amber-50/60 dark:bg-amber-950/20"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    }`}
                >
                  <div
                    className={`flex items-center gap-4 px-8 py-5 border-b ${section.isWarning
                      ? "border-amber-200 dark:border-amber-800/50 bg-amber-100/40 dark:bg-amber-900/20"
                      : "border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
                      }`}
                  >
                    <div
                      className={`flex items-center justify-center h-9 w-9 rounded-xl flex-shrink-0 ${section.isWarning
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-violet-500/10 text-violet-600 dark:text-violet-400"
                        }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {section.title}
                    </h2>
                  </div>

                  <div className="px-8 py-6">
                    {section.isList ? (
                      <>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                          You agree to comply with the following:
                        </p>
                        <ul className="space-y-2">
                          {section.isList.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-3 text-sm text-slate-500 dark:text-slate-400"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-500 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p
                        className={`text-sm leading-relaxed ${section.isWarning
                          ? "text-amber-800 dark:text-amber-200 font-medium"
                          : "text-slate-500 dark:text-slate-400"
                          }`}
                      >
                        {section.content}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          {/* <div className="max-w-4xl mx-auto mt-16 rounded-2xl bg-gradient-to-br from-violet-500/10 via-violet-500/5 to-transparent border border-violet-500/20 px-10 py-10 text-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Have questions about these terms?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              If anything in these terms is unclear, our team is happy to
              explain. We want you to feel fully informed.
            </p>
            <a
              href="mailto:legal@agreewise.ai"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Mail className="h-4 w-4" />
              Contact Legal Team
            </a>
          </div> */}
        </section>

        <Footer />
      </main>
    </div>
  );
}
