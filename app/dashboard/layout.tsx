import { DashboardSidebar } from "@/components/dashboard-components/DashboardSidebar"
import { ScrollToTop } from "@/components/dashboard-components/ScrollToTop"
import { Separator } from "@/components/ui/separator"
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/ThemeToggle"
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Link from "next/link";
import { Bell, HelpCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
	const session = await getServerSession(authOptions);
	const user = session?.user;

	return (
		<SidebarProvider>
			<DashboardSidebar />
			<SidebarInset className="bg-slate-50 dark:bg-slate-950 flex flex-col min-h-screen">
				{/* Sticky Top Header */}
				<header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 transition-[width,height] ease-linear">
					{/* Left Section: Sidebar Toggle & Section Title */}
					<div className="flex items-center gap-3">
						<SidebarTrigger className="-ml-1 text-slate-500 hover:text-slate-900 dark:hover:text-white" />
						<Separator
							orientation="vertical"
							className="h-4 bg-slate-200 dark:bg-slate-800"
						/>
						<span className="text-xs font-bold text-slate-950 dark:text-white font-mono tracking-wider uppercase">
							AgreeWise
						</span>
						<div className="hidden lg:flex items-center gap-6 ml-8 text-sm">
							<Link href="/dashboard/upload-agreement" className="text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold transition-colors">
								Upload
							</Link>
							<Link href="/dashboard/agreements" className="text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold transition-colors">
								My History
							</Link>
						</div>
					</div>

					{/* Right Section: System icons & Profile */}
					<div className="flex items-center gap-4">
						<button className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-950 rounded-full transition-all" title="Notifications">
							<Bell className="h-4 w-4" />
						</button>
						<button className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-950 rounded-full transition-all" title="Help Center">
							<HelpCircle className="h-4 w-4" />
						</button>

						<ThemeToggle />

						<Separator
							orientation="vertical"
							className="h-4 bg-slate-200 dark:bg-slate-800"
						/>

						{user && (
							<div className="flex items-center gap-3 pl-1">
								<div className="text-right hidden sm:block">
									<p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
										{user.name}
									</p>
									<p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
										Workspace Owner
									</p>
								</div>
								<Avatar className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800">
									<AvatarImage src={user.avatar} alt={user.name || "User"} />
									<AvatarFallback className="rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
										{user.name ? user.name.charAt(0).toUpperCase() : "U"}
									</AvatarFallback>
								</Avatar>
							</div>
						)}
					</div>
				</header>

				{/* Scrollable Main Area */}
				<main className="flex-1 flex flex-col p-4 lg:p-6 overflow-y-auto">
					{children}
				</main>

				{/* Floating Scroll-to-Top */}
				<ScrollToTop />
			</SidebarInset>
		</SidebarProvider>
	)
}
