import Link from "next/link";
import { Button } from "@/components/ui/button";
import { connectToDatabase } from "@/lib/db/mongoose";
import { Agreement, IAgreement, IClause, IRisk } from "@/models/agreement.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { DashboardFooter } from "@/components/dashboard-components/DashboardFooter";
import {
	FileText,
	ShieldAlert,
	ShieldCheck,
	CheckCircle2,
	ArrowRight,
	Lightbulb,
	Activity,
	UploadCloud,
	ChevronRight,
	ExternalLink,
	Lock
} from "lucide-react";

export default async function DashboardPage() {
	await connectToDatabase();
	const session = await getServerSession(authOptions);
	if (!session || !session.user) {
		redirect("/auth/signin");
	}

	const userId = session.user.id;
	const username = session.user.name || "User";

	// Fetch 5 most recent agreements
	const agreements = await Agreement.find({ user: userId })
		.sort({ createdAt: -1 })
		.limit(5);

	const totalAnalyzed = await Agreement.countDocuments({ user: userId });

	// Compute total high risks and total clauses
	const userAgreements = await Agreement.find({ user: userId });
	let highRiskCount = 0;
	let totalClausesCount = 0;
	userAgreements.forEach((ag: IAgreement) => {
		totalClausesCount += ag.clauses?.length || 0;
		ag.clauses?.forEach((cl: IClause) => {
			if (cl.risks?.some((r: IRisk) => r.risk_level === "high")) {
				highRiskCount++;
			}
		});
	});

	return (
		<div className="max-w-[1440px] mx-auto w-full p-4 lg:p-8 space-y-8 animate-fade-in">
			{/* Welcome Section */}
			<section>
				<h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
					Welcome back, {username}.
				</h1>
				<p className="text-slate-500 dark:text-slate-400 mt-1.5 text-base md:text-lg">
					{highRiskCount > 0
						? `Ready for today's analysis? You have ${highRiskCount} high-priority risks waiting in your agreements.`
						: "Ready for today's analysis? All your documents are currently optimal."}
				</p>
			</section>

			{/* Grid Layout */}
			<div className="grid grid-cols-12 gap-6 lg:gap-8">
				{/* Left/Main Column */}
				<div className="col-span-12 lg:col-span-9 space-y-8">
					
					{/* Metrics Row */}
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
						{/* Card 1 */}
						<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-sm group">
							<div className="flex justify-between items-center text-slate-500 dark:text-slate-400 mb-4">
								<span className="text-xs uppercase tracking-wider font-semibold">Total Analyzed</span>
								<FileText className="h-5 w-5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
							</div>
							<div className="flex items-baseline gap-2">
								<span className="text-4xl font-bold text-slate-900 dark:text-white">{totalAnalyzed}</span>
								<span className="text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded">
									Active
								</span>
							</div>
						</div>

						{/* Card 2 */}
						<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-sm group">
							<div className="flex justify-between items-center text-slate-500 dark:text-slate-400 mb-4">
								<span className="text-xs uppercase tracking-wider font-semibold">High Risks Flagged</span>
								<ShieldAlert className="h-5 w-5 text-slate-400 group-hover:text-rose-600 transition-colors" />
							</div>
							<div className="flex items-baseline gap-2">
								<span className="text-4xl font-bold text-slate-900 dark:text-white">{highRiskCount}</span>
								<span className={`text-xs font-semibold px-2 py-0.5 rounded ${highRiskCount > 0 ? "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>
									{highRiskCount > 0 ? "High Priority" : "Clean"}
								</span>
							</div>
						</div>

						{/* Card 3 */}
						<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-sm group">
							<div className="flex justify-between items-center text-slate-500 dark:text-slate-400 mb-4">
								<span className="text-xs uppercase tracking-wider font-semibold">Clauses Simplified</span>
								<ShieldCheck className="h-5 w-5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
							</div>
							<div className="flex items-baseline gap-2">
								<span className="text-4xl font-bold text-slate-900 dark:text-white">{totalClausesCount}</span>
								<span className="text-xs font-semibold bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded">
									All time
								</span>
							</div>
						</div>
					</div>

					{/* Featured CTA Banner */}
					<div className="relative overflow-hidden bg-slate-950 text-white rounded-xl p-8 lg:p-12 group shadow-sm border border-slate-800">
						{/* Radial glow background pattern */}
						<div className="absolute inset-0 opacity-20 pointer-events-none">
							<div className="absolute top-0 right-0 w-80 h-80 bg-blue-500 blur-[120px] rounded-full -mr-20 -mt-20"></div>
							<div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-600 blur-[100px] rounded-full -ml-10 -mb-10"></div>
						</div>
						
						<div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
							<div className="max-w-xl space-y-4">
								<span className="inline-block px-3 py-1 bg-white/10 border border-white/5 rounded-full text-xs font-semibold tracking-wider uppercase">
									AI-Powered Compliance
								</span>
								<h2 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
									Instant Risk Assessment with AgreeWise AI
								</h2>
								<p className="text-slate-300 text-sm md:text-base leading-relaxed">
									Upload any legal document to identify missing clauses, liability loopholes, and non-standard terms in seconds. Make informed decisions instantly.
								</p>
								<div className="pt-2">
									<Button asChild className="bg-white hover:bg-slate-100 text-slate-950 rounded-lg px-6 py-5 font-semibold text-sm transition-colors group/btn">
										<Link href="/dashboard/upload-agreement" className="flex items-center gap-2">
											Upload New Agreement
											<UploadCloud className="h-4 w-4 text-slate-900 group-hover/btn:translate-y-[-2px] transition-transform" />
										</Link>
									</Button>
								</div>
							</div>
							
							{/* Right side floating graphic placeholder matching Stitch */}
							<div className="hidden md:flex w-48 h-48 bg-white/5 rounded-2xl border border-white/10 items-center justify-center p-8 backdrop-blur-sm shadow-inner shrink-0 animate-pulse duration-[3000ms]">
								<div className="flex flex-col items-center text-center space-y-2">
									<Activity className="h-12 w-12 text-slate-400" />
									<span className="text-xs font-mono text-slate-400">AGREEWISE ENGINE</span>
								</div>
							</div>
						</div>
					</div>

					{/* Recent Agreements Table */}
					<section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
						<div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
							<h3 className="font-semibold text-lg text-slate-900 dark:text-white">Recent Agreements</h3>
							<Button variant="ghost" asChild className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold text-sm flex items-center gap-1.5 p-0">
								<Link href="/dashboard/agreements">
									View All <ChevronRight className="h-4 w-4" />
								</Link>
							</Button>
						</div>

						<div className="overflow-x-auto">
							{agreements.length === 0 ? (
								<div className="p-8 text-center space-y-4">
									<p className="text-sm text-slate-500 dark:text-slate-400">
										No agreements analyzed yet.
									</p>
									<Button asChild variant="outline">
										<Link href="/dashboard/upload-agreement" className="flex items-center gap-2">
											Upload Your First Agreement
										</Link>
									</Button>
								</div>
							) : (
								<table className="w-full text-left border-collapse">
									<thead>
										<tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
											<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
												Document Name
											</th>
											<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
												Date
											</th>
											<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
												Status
											</th>
											<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
												Actions
											</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
										{agreements.map((agreement) => {
											// Check if agreement has high-risk clauses
											const hasHighRisk = agreement.clauses?.some((c: IClause) =>
												c.risks?.some((r: IRisk) => r.risk_level === "high")
											);

											return (
												<tr key={agreement._id.toString()} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors group">
													<td className="px-6 py-4">
														<div className="flex items-center gap-3">
															<FileText className={`h-5 w-5 ${hasHighRisk ? "text-rose-500" : "text-slate-400"}`} />
															<span className="text-sm font-medium text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
																{agreement.title || "Untitled Agreement"}
															</span>
														</div>
													</td>
													<td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
														{new Date(agreement.createdAt).toLocaleDateString("en-US", {
															month: "short",
															day: "numeric",
															year: "numeric",
														})}
													</td>
													<td className="px-6 py-4 whitespace-nowrap">
														{hasHighRisk ? (
															<span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-100/50 dark:border-rose-900/30 uppercase tracking-wide">
																Flagged
															</span>
														) : (
															<span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30 uppercase tracking-wide">
																Completed
															</span>
														)}
													</td>
													<td className="px-6 py-4 text-right whitespace-nowrap">
														<Button asChild size="sm" variant="secondary" className="font-semibold text-xs py-1.5 h-8 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors">
															<Link href={`/dashboard/agreements/agreement/${agreement._id}`}>
																Open
															</Link>
														</Button>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							)}
						</div>
					</section>
				</div>

				{/* Right Column (Guidance & Sidebar Panels) */}
				<div className="col-span-12 lg:col-span-3 space-y-6">
					
					{/* Tips & Guidance Card */}
					<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
						<div className="flex items-center gap-2 mb-6">
							<Lightbulb className="h-5 w-5 text-amber-500" />
							<h3 className="font-semibold text-base text-slate-900 dark:text-white">Tips & Guidance</h3>
						</div>
						
						<ul className="space-y-6">
							<li className="group cursor-pointer">
								<h4 className="text-sm font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
									Identify high-risk clauses
								</h4>
								<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
									Learn how AgreeWise flags indemnification and liability terms that deviate from industry standards.
								</p>
								<div className="mt-2 h-0.5 w-0 bg-slate-950 dark:bg-white group-hover:w-full transition-all duration-300"></div>
							</li>
							<li className="group cursor-pointer">
								<h4 className="text-sm font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
									Automating your workflow
								</h4>
								<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
									Integrate LexCompliance with your existing ERP to auto-ingest monthly vendor contracts.
								</p>
								<div className="mt-2 h-0.5 w-0 bg-slate-950 dark:bg-white group-hover:w-full transition-all duration-300"></div>
							</li>
							<li className="group cursor-pointer">
								<h4 className="text-sm font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1">
									Collaborative reviews
								</h4>
								<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
									How to use the shared annotations feature to get legal counsel's sign-off faster.
								</p>
								<div className="mt-2 h-0.5 w-0 bg-slate-950 dark:bg-white group-hover:w-full transition-all duration-300"></div>
							</li>
						</ul>
						
						<Button variant="outline" asChild className="w-full mt-6 py-2 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
							<Link href="/dashboard/tips">
								View Help Center
							</Link>
						</Button>
					</div>

					{/* System Status Micro-card */}
					<div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3 shadow-sm">
						<div className="relative flex h-3 w-3">
							<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
							<span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
						</div>
						<div>
							<p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
								System Status: Optimal
							</p>
							<p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
								AgreeWise Engine v2.4 Active
							</p>
						</div>
					</div>

					{/* Compliance Checker Card */}
					<div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 h-64 shadow-sm group cursor-pointer flex flex-col justify-end p-5">
						<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-950/80 via-slate-950 to-slate-950 z-0"></div>
						
						<div className="relative z-10 space-y-2">
							<span className="inline-block px-2 py-0.5 bg-blue-500/20 border border-blue-500/30 text-blue-400 text-[10px] uppercase font-bold tracking-wider rounded">
								New Feature
							</span>
							<h4 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
								Cross-Border Compliance <ExternalLink className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
							</h4>
							<p className="text-xs text-slate-400 leading-relaxed">
								Validate your agreements against EU GDPR and California privacy laws instantly.
							</p>
						</div>
					</div>
				</div>
			</div>
			<DashboardFooter />
		</div>
	);
}
