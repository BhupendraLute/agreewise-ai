"use client";

import * as React from "react";
import { FileText, Home, UploadCloud, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarRail,
} from "@/components/ui/sidebar";
import Image from "next/image";
import { NavMain } from "./NavMain";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

export function DashboardSidebar({
	...props
}: React.ComponentProps<typeof Sidebar>) {
	const {data: session} = useSession();
	const user = session?.user;
	const pathname = usePathname();

	const navMainItems = [
		{
			title: "Home",
			url: "/dashboard",
			icon: Home,
			isActive: pathname === "/dashboard",
		},
		{
			title: "Upload Agreement",
			url: "/dashboard/upload-agreement",
			icon: UploadCloud,
			isActive: pathname === "/dashboard/upload-agreement",
		},
		{
			title: "All Agreements",
			url: "/dashboard/agreements",
			icon: FileText,
			isActive: pathname === "/dashboard/agreements" || pathname.startsWith("/dashboard/agreements/"),
		},
	];
	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarContent>
				<SidebarGroup className="pt-3 mb-2">
					<SidebarMenu>
						<SidebarMenuItem className="pointer-events-none">
							<div className="flex items-center gap-3 px-2 py-1.5">
								<div className="w-8 h-8 bg-slate-950 dark:bg-white rounded flex items-center justify-center shrink-0">
									<Image
										src="/favicon.webp"
										alt="AgreeWise"
										width={20}
										height={20}
										className="size-5"
									/>
								</div>
								<div className="group-data-[collapsible=icon]:hidden overflow-hidden">
									<h2 className="font-semibold text-sm text-slate-900 dark:text-white leading-tight truncate">AgreeWise</h2>
									<p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5 truncate">Precision Analysis</p>
								</div>
							</div>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarGroup>
				<NavMain items={navMainItems} />
			</SidebarContent>
			<SidebarFooter className="p-3 border-t border-slate-200 dark:border-slate-800">
				<Button
					onClick={() => signOut()}
					variant="outline"
					className="w-full justify-start gap-2.5 text-rose-600 bg-rose-50/50 hover:bg-rose-100 hover:text-rose-700 border border-rose-100 hover:border-rose-200 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/30 dark:hover:border-rose-900/50 text-xs font-bold uppercase tracking-wider h-9 px-3 transition-all"
				>
					<LogOut className="h-4 w-4 shrink-0" />
					<span className="group-data-[collapsible=icon]:hidden">Log Out</span>
				</Button>
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
