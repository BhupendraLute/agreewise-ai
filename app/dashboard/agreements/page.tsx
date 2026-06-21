import { connectToDatabase } from "@/lib/db/mongoose";
import { Agreement, IAgreement, IClause, IRisk } from "@/models/agreement.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PaginationUI from "@/components/dashboard-components/PaginationUI";
import { AgreementsFilterControls } from "@/components/dashboard-components/AgreementsFilterControls";
import { DeleteAgreementButton } from "@/components/dashboard-components/DeleteAgreementButton";
import { DashboardFooter } from "@/components/dashboard-components/DashboardFooter";
import {
	FileText,
	AlertTriangle,
	CheckCircle2,
	ExternalLink,
	Sparkles,
	UploadCloud,
	ChevronRight,
	HelpCircle
} from "lucide-react";

const PAGE_SIZE = 6;

interface SearchParams {
	page?: string;
	search?: string;
	filter?: string;
}

export default async function AgreementsPage({
	searchParams,
}: {
	searchParams: Promise<SearchParams>;
}) {
	await connectToDatabase();

	const session = await getServerSession(authOptions);
	if (!session || !session.user) {
		redirect("/auth/signin");
	}

	const params = await searchParams;
	const currentPage = parseInt(params.page || "1", 10);
	const searchVal = params.search || "";
	const filterVal = params.filter || "all";

	// Build dynamic MongoDB query
	let query: any = { user: session.user.id };

	if (searchVal.trim()) {
		query.title = { $regex: searchVal.trim(), $options: "i" };
	}

	if (filterVal === "high-risk") {
		query["clauses.risks.risk_level"] = "high";
	}

	// Fetch statistics
	const totalCount = await Agreement.countDocuments({ user: session.user.id });
	const criticalCount = await Agreement.countDocuments({
		user: session.user.id,
		"clauses.risks.risk_level": "high",
	});

	// Fetch agreements matching filter/search
	const totalAgreements = await Agreement.countDocuments(query);
	const totalPages = Math.ceil(totalAgreements / PAGE_SIZE);

	const rawAgreements = await Agreement.find(query)
		.sort({ createdAt: -1 })
		.skip((currentPage - 1) * PAGE_SIZE)
		.limit(PAGE_SIZE);

	const agreements = JSON.parse(JSON.stringify(rawAgreements));

	return (
		<div className="max-w-[1440px] mx-auto w-full p-4 lg:p-8 space-y-8 animate-fade-in">
			{/* Page Header */}
			<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
				<div>
					<h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
						All Agreements
					</h1>
					<p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
						Manage and audit your analyzed legal documents
					</p>
				</div>
				<Button asChild className="bg-slate-950 hover:bg-slate-900 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 flex items-center gap-2 rounded-lg font-semibold shadow-sm px-5 py-2.5">
					<Link href="/dashboard/upload-agreement">
						<UploadCloud className="h-4 w-4" />
						Upload New
					</Link>
				</Button>
			</div>

			{/* Filters & Stats Bar */}
			<AgreementsFilterControls criticalCount={criticalCount} totalCount={totalCount} />

			{/* Agreements Data Grid */}
			<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
				{agreements.length === 0 ? (
					<div className="p-12 text-center space-y-4">
						<div className="w-12 h-12 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center mx-auto text-slate-400 dark:text-slate-600">
							<FileText className="h-6 w-6" />
						</div>
						<div className="space-y-1">
							<h3 className="text-base font-semibold text-slate-900 dark:text-white">
								No agreements found
							</h3>
							<p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
								{searchVal || filterVal !== "all"
									? "No documents match your filter. Try adjusting your search query or filters."
									: "Get started by uploading and analyzing your first contract."}
							</p>
						</div>
						<div className="pt-2">
							{searchVal || filterVal !== "all" ? (
								<Button asChild variant="outline">
									<Link href="/dashboard/agreements">
										Clear Filters
									</Link>
								</Button>
							) : (
								<Button asChild>
									<Link href="/dashboard/upload-agreement" className="flex items-center gap-2">
										Upload Agreement
									</Link>
								</Button>
							)}
						</div>
					</div>
				) : (
					<>
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
										<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
											Document Title
										</th>
										<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
											Date Analyzed
										</th>
										<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
											Category
										</th>
										<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
											Risk Status
										</th>
										<th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">
											Actions
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-slate-100 dark:divide-slate-800">
									{agreements.map((agreement: any) => {
										// Compute high risk count for this agreement
										const highRiskCount = agreement.clauses?.reduce((acc: number, c: any) => {
											return acc + (c.risks?.filter((r: any) => r.risk_level === "high").length || 0);
										}, 0) || 0;

										return (
											<tr key={agreement._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/20 transition-colors group cursor-pointer">
												<td className="px-6 py-5">
													<div className="flex items-center gap-3">
														<FileText className={`h-5 w-5 ${highRiskCount > 0 ? "text-rose-500" : "text-slate-450"}`} />
														<div>
															<span className="font-semibold text-sm text-slate-900 dark:text-white block hover:text-blue-600 dark:hover:text-blue-400">
																<Link href={`/dashboard/agreements/agreement/${agreement._id}`}>
																	{agreement.title || "Untitled Document"}
																</Link>
															</span>
															{agreement.category && (
																<span className="text-xs text-slate-500 dark:text-slate-400">
																	{agreement.category}
																</span>
															)}
														</div>
													</div>
												</td>
												<td className="px-6 py-5 text-sm text-slate-500 dark:text-slate-400 font-mono">
													{new Date(agreement.createdAt).toLocaleDateString("en-US", {
														month: "short",
														day: "numeric",
														year: "numeric",
													})}
												</td>
												<td className="px-6 py-5">
													<span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-xs font-semibold">
														{agreement.category || "General"}
													</span>
												</td>
												<td className="px-6 py-5">
													{highRiskCount > 0 ? (
														<div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-semibold text-sm">
															<AlertTriangle className="h-4 w-4" />
															<span>{highRiskCount} High Risks</span>
														</div>
													) : (
														<div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
															<CheckCircle2 className="h-4 w-4" />
															<span>Low Risk</span>
														</div>
													)}
												</td>
												<td className="px-6 py-5 text-right">
													<div className="flex justify-end items-center gap-2">
														<Button asChild size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-full transition-colors" title="View Details">
															<Link href={`/dashboard/agreements/agreement/${agreement._id}`}>
																<ExternalLink className="h-4 w-4" />
															</Link>
														</Button>
														<DeleteAgreementButton
															agreementId={agreement._id}
															agreementTitle={agreement.title || "Untitled Document"}
														/>
													</div>
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>

						{/* Pagination Footer */}
						{totalPages > 1 && (
							<div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 flex justify-between items-center border-t border-slate-200 dark:border-slate-800">
								<span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
									Showing page {currentPage} of {totalPages} ({totalAgreements} total results)
								</span>
								<PaginationUI currentPage={currentPage} totalPages={totalPages} />
							</div>
						)}
					</>
				)}
			</div>

			{/* Bento Info Row (Asymmetric Elements) */}
			<section className="grid grid-cols-12 gap-6 mt-4">
				{/* Left Bento: Stats & Info */}
				<div className="col-span-12 md:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col justify-between group shadow-sm transition-all duration-300">
					<div className="space-y-2">
						<h3 className="font-bold text-lg text-slate-900 dark:text-white">
							Automated Audit Intelligence
						</h3>
						<p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
							LexCompliance AI scans for 40+ regulatory risk types including GDPR compliance, liability caps, and termination rights in seconds.
						</p>
					</div>
					
					<div className="mt-8 flex flex-wrap gap-4">
						<div className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200/60 dark:border-slate-800/60 w-32 md:w-40 text-center">
							<span className="text-3xl font-extrabold text-slate-900 dark:text-white">85%</span>
							<span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
								Faster Review
							</span>
						</div>
						<div className="flex flex-col items-center p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200/60 dark:border-slate-800/60 w-32 md:w-40 text-center">
							<span className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalCount}+</span>
							<span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
								Audits Completed
							</span>
						</div>
					</div>
				</div>

				{/* Right Bento: Notification Card */}
				<div className="col-span-12 md:col-span-4 bg-slate-950 text-white border border-slate-800 rounded-xl p-8 flex flex-col justify-between shadow-lg relative overflow-hidden group">
					<div className="absolute inset-0 opacity-15 pointer-events-none">
						<div className="absolute top-0 right-0 w-36 h-36 bg-blue-500 blur-[60px] rounded-full"></div>
					</div>

					<div className="relative z-10 space-y-4">
						<div className="w-10 h-10 rounded bg-white/10 flex items-center justify-center">
							<Sparkles className="h-5 w-5 text-blue-400" />
						</div>
						<h3 className="font-bold text-base text-white">Ready for Renewal?</h3>
						<p className="text-xs text-slate-400 leading-relaxed">
							You have contracts nearing review deadlines. Start your risk audit now to negotiate better compliance terms.
						</p>
					</div>

					<Button asChild className="bg-white hover:bg-slate-100 text-slate-950 font-semibold text-xs mt-6 py-2.5 rounded-lg w-full group/btn transition-colors">
						<Link href="/dashboard/upload-agreement" className="flex items-center justify-center gap-1.5">
							Verify Agreements
							<ChevronRight className="h-4 w-4 group-hover/btn:translate-x-0.5 transition-transform" />
						</Link>
					</Button>
				</div>
			</section>
			<DashboardFooter />
		</div>
	);
}
