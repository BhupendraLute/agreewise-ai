import Navbar from "@/components/Navbar";
import Footer from "@/components/landing-page-components/Footer";
import { Shield, Lock, Eye, Database, Mail, Globe } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — AgreeWise AI",
  description:
    "Learn how AgreeWise AI collects, uses, and protects your personal information. We are committed to your privacy and data security.",
};

const sections = [
  {
    icon: Database,
    title: "Information We Collect",
    content: [
      {
        subtitle: "Account Information",
        text: "When you create an account, we collect your name and email address. If you register with a password, it is hashed using bcrypt before storage and is never stored in plain text. If you sign in via Google or GitHub OAuth, we receive only your name, email address, and profile picture from those providers — we do not receive your OAuth passwords.",
      },
      {
        subtitle: "Document Data",
        text: "When you upload a PDF, the file is parsed in memory to extract its text content. Only the extracted text is sent to our AI processing service (OpenCode Zen API) to generate the analysis. The original PDF binary is never written to our database or any persistent storage. We store the resulting AI-generated analysis — clauses, obligations, rights, risks, and tips — in your account on MongoDB.",
      },
      {
        subtitle: "Usage & Rate-Limit Data",
        text: "We collect and temporarily store your IP address and request timestamps in our rate-limit system to prevent abuse and enforce fair-use quotas. This data is automatically deleted after its TTL (time-to-live) expires. We do not collect browser fingerprints, device identifiers, or behavioural analytics.",
      },
    ],
  },
  {
    icon: Eye,
    title: "How We Use Your Information",
    content: [
      {
        subtitle: "Service Delivery",
        text: "Your document text is transmitted to the OpenCode Zen API solely to generate the legal analysis you requested. It is not used to train AI models, sold to third parties, or retained by the AI provider beyond the scope of a single request.",
      },
      {
        subtitle: "Account Management",
        text: "We use your email address for authentication and to send critical account notices such as password resets. We do not send marketing emails without your explicit consent, and we do not share your email with any third-party marketing platforms.",
      },
      {
        subtitle: "Security & Fraud Prevention",
        text: "IP addresses are used to enforce per-user and per-endpoint rate limits (e.g., 5 document analyses per minute, 10 PDF uploads per minute). This protects platform integrity and ensures fair access for all users.",
      },
    ],
  },
  {
    icon: Lock,
    title: "Data Security",
    content: [
      {
        subtitle: "Encryption",
        text: "All data in transit is encrypted using TLS. Data at rest is secured by MongoDB Atlas's built-in encryption. User passwords are hashed with bcrypt (with a minimum work factor) before being persisted — plaintext passwords are never stored.",
      },
      {
        subtitle: "Access Controls",
        text: "Each agreement analysis is scoped to the authenticated user's ID. Our API routes validate the session on every request using NextAuth. No agreement data is accessible without a valid session belonging to the owner of that record.",
      },
      {
        subtitle: "Third-Party Processors",
        text: "We rely on the following third-party processors: MongoDB Atlas (database storage), OpenCode Zen API (AI document analysis), and Google / GitHub (OAuth authentication). PDF parsing is handled in-process by the pdf-parse-fixed library and does not involve any external network call.",
      },
    ],
  },
  {
    icon: Globe,
    title: "Cookies & Tracking",
    content: [
      {
        subtitle: "Essential Cookies",
        text: "We use a NextAuth session cookie to maintain your authenticated login state. This is strictly necessary and cannot be disabled. A cookie consent preference is stored in your browser's localStorage (not a cookie) to remember your choices on this page.",
      },
      {
        subtitle: "Preference Storage",
        text: "With your consent, we store your UI preferences (e.g., dark/light theme) in localStorage. This data never leaves your device and is not transmitted to our servers.",
      },
      {
        subtitle: "No Third-Party Tracking",
        text: "AgreeWise does not use any third-party analytics services (e.g., Google Analytics), advertising networks, or tracking pixels. We do not set any cross-site tracking cookies.",
      },
    ],
  },
  {
    icon: Shield,
    title: "Your Rights",
    content: [
      {
        subtitle: "Data Access & Portability",
        text: "You have the right to request a copy of all personal data we hold about you. Your agreement analyses are already accessible in full from your dashboard. For a structured data export, contact us at privacy@agreewise.ai.",
      },
      {
        subtitle: "Data Deletion",
        text: "You can delete individual agreement analyses at any time from the dashboard using the delete button. Deleting an analysis permanently removes it from our database. To delete your entire account and all associated data, contact privacy@agreewise.ai and we will complete the request within 30 days.",
      },
      {
        subtitle: "Corrections",
        text: "If any personal data we hold about you is inaccurate, you have the right to request corrections. Account details such as your name can be updated through your OAuth provider (Google or GitHub).",
      },
    ],
  },
  {
    icon: Mail,
    title: "Contact & Updates",
    content: [
      {
        subtitle: "Data Controller",
        text: "AgreeWise AI is the data controller responsible for your personal information. For any privacy-related inquiries — including data access, deletion, or correction requests — please contact privacy@agreewise.ai.",
      },
      {
        subtitle: "Policy Changes",
        text: "We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will post the updated policy at this URL. For material changes, we will display a notice on the platform. Your continued use after changes take effect constitutes acceptance.",
      },
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full mx-auto max-w-[1440px]">
      <Navbar />
      <main className="bg-background">
        {/* Hero */}
        <section className="relative py-20 px-6 md:px-12 lg:px-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 pointer-events-none" />
          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <Shield className="h-4 w-4" />
              Legal Document
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              Privacy Policy
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              We believe you have a right to know exactly how your data is
              collected, used, and protected. This policy explains everything —
              in plain language, not legalese.
            </p>
            <p className="mt-4 text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
              Last updated: June 21, 2025 · Effective immediately
            </p>
          </div>
        </section>

        {/* Sections */}
        <section className="py-16 px-6 md:px-12 lg:px-24">
          <div className="max-w-4xl mx-auto space-y-12">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  {/* Section Header */}
                  <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                    <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary flex-shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {section.title}
                    </h2>
                  </div>

                  {/* Subsections */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {section.content.map((item) => (
                      <div key={item.subtitle} className="px-8 py-6">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                          {item.subtitle}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          {/* <div className="max-w-4xl mx-auto mt-16 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 px-10 py-10 text-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Questions about your privacy?
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              We are happy to help clarify anything in this policy. Reach out
              and we will respond within 2 business days.
            </p>
            <a
              href="mailto:privacy@agreewise.ai"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Mail className="h-4 w-4" />
              Contact Privacy Team
            </a>
          </div> */}
        </section>
        <Footer />
      </main>
    </div>
  );
}
