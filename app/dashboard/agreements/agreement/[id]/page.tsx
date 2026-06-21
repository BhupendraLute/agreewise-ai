import { notFound, redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db/mongoose";
import { Agreement } from "@/models/agreement.model";
import { User } from "@/models/user.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AgreementAnalysisDashboard } from "@/components/dashboard-components/AgreementAnalysisDashboard";
import { AgreementAgentChat } from "@/components/dashboard-components/AgreementAgentChat";
import { BarChart3, MessageSquareText, FileText, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function AgreementPage({
	params,
}: {
	params: { id: string };
}) {
	const { id } = await params;
	await connectToDatabase();

	// check session
	const session = await getServerSession(authOptions);
	if (!session || session === null) {
		redirect("/auth/signin");
	}

	// fetch agreement
	const agreement = await Agreement.findById(id);
	if (!agreement) {
		notFound();
	}

	// check ownership
	const user = await User.findById(agreement.user);
	if (!user || user._id.toString() !== session?.user.id) {
		notFound();
	}

	// Parse it safely for client component hydration
	const agreementData = JSON.parse(JSON.stringify(agreement));

	return (
		<div className="max-w-6xl mx-auto py-6 px-4 space-y-6 animate-fade-in duration-200">
			{/* Breadcrumbs / Back button */}
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Link href="/dashboard/agreements" className="hover:text-primary transition font-medium">
					Agreements
				</Link>
				<ChevronRight className="h-4 w-4 shrink-0" />
				<span className="text-foreground font-semibold truncate max-w-[200px] md:max-w-[400px]">
					{agreementData.title}
				</span>
			</div>

			{/* Page Header */}
			<div className="border-b border-border/80 pb-4">
				<h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
					{agreementData.title}
				</h1>
				<p className="text-xs text-muted-foreground mt-1">
					Processed on {new Date(agreementData.createdAt).toLocaleDateString()}
				</p>
			</div>

			{/* Tabs Layout */}
			<Tabs defaultValue="analysis" className="w-full">
				<TabsList className="grid grid-cols-3 max-w-md mb-6">
					<TabsTrigger value="analysis" className="flex items-center justify-center gap-1.5">
						<BarChart3 className="h-4 w-4" />
						Overview
					</TabsTrigger>
					<TabsTrigger value="chat" className="flex items-center justify-center gap-1.5">
						<MessageSquareText className="h-4 w-4" />
						AI Workspace
					</TabsTrigger>
					<TabsTrigger value="document" className="flex items-center justify-center gap-1.5">
						<FileText className="h-4 w-4" />
						Full Text
					</TabsTrigger>
				</TabsList>

				<TabsContent value="analysis" className="focus-visible:outline-none">
					<AgreementAnalysisDashboard agreement={agreementData} />
				</TabsContent>

				<TabsContent value="chat" className="focus-visible:outline-none">
					<AgreementAgentChat agreement={agreementData} />
				</TabsContent>

				<TabsContent value="document" className="focus-visible:outline-none">
					<div className="space-y-4 border border-border rounded-2xl p-6 bg-card/30 shadow-inner">
						<div className="flex justify-between items-center pb-2 border-b border-border/60">
							<h3 className="font-bold text-foreground">Full Agreement Document</h3>
							<Badge variant="secondary" className="text-xs">
								{agreementData.category}
							</Badge>
						</div>
						<pre className="whitespace-pre-wrap p-6 rounded-xl bg-muted/20 text-foreground text-sm border border-border/60 leading-relaxed font-sans overflow-x-auto max-h-[60vh] scrollbar-thin">
							{agreementData.agreement_text}
						</pre>
					</div>
				</TabsContent>
			</Tabs>
		</div>
	);
}

