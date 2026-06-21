import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/theme-provider";
import { CookieConsentBanner } from "../components/CookieConsentBanner";
import SessionWrapper from "@/components/SessionWrapper";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "AgreeWise AI",
	description:
		"AgreeWise is an AI-powered platform that transforms complex legal documents into plain, simple language so you can understand what you’re signing — with confidence and clarity.",
	icons: {
		icon: "/favicon.webp",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}
				suppressHydrationWarning
			>
				<SessionWrapper>
					<ThemeProvider
						attribute="class"
						defaultTheme="system"
						enableSystem
						disableTransitionOnChange
					>
						{children}
						<CookieConsentBanner />
					</ThemeProvider>
				</SessionWrapper>
			</body>
		</html>
	);
}
