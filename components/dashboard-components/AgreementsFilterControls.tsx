"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, KeyboardEvent } from "react";
import { Search, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterControlsProps {
	criticalCount: number;
	totalCount: number;
}

export function AgreementsFilterControls({ criticalCount, totalCount }: FilterControlsProps) {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const activeFilter = searchParams.get("filter") || "all";
	const currentSearch = searchParams.get("search") || "";

	const [searchVal, setSearchVal] = useState(currentSearch);

	// Sync local search input with URL search param changes
	useEffect(() => {
		setSearchVal(currentSearch);
	}, [currentSearch]);

	const handleFilterChange = (filter: string) => {
		const params = new URLSearchParams(searchParams.toString());
		if (filter && filter !== "all") {
			params.set("filter", filter);
		} else {
			params.delete("filter");
		}
		params.set("page", "1");
		router.push(`${pathname}?${params.toString()}`);
	};

	const handleSearchSubmit = () => {
		const params = new URLSearchParams(searchParams.toString());
		if (searchVal.trim()) {
			params.set("search", searchVal.trim());
		} else {
			params.delete("search");
		}
		params.set("page", "1");
		router.push(`${pathname}?${params.toString()}`);
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter") {
			handleSearchSubmit();
		}
	};

	return (
		<div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
			{/* Left Side: Filter Tabs & Search Bar */}
			<div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto items-stretch sm:items-center">
				{/* Search Box */}
				<div className="relative w-full sm:w-72">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
					<input
						type="text"
						value={searchVal}
						onChange={(e) => setSearchVal(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Search by title..."
						className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-650"
					/>
					{searchVal && (
						<button
							onClick={() => {
								setSearchVal("");
								const params = new URLSearchParams(searchParams.toString());
								params.delete("search");
								params.set("page", "1");
								router.push(`${pathname}?${params.toString()}`);
							}}
							className="absolute right-14 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 px-1"
						>
							Clear
						</button>
					)}
					<button
						onClick={handleSearchSubmit}
						className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-slate-950 dark:bg-white text-white dark:text-slate-950 px-2.5 py-1 rounded text-xs font-semibold hover:opacity-90 transition-opacity"
					>
						Go
					</button>
				</div>

				{/* Filter Tabs */}
				<div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200/50 dark:border-slate-900/50">
					<button
						onClick={() => handleFilterChange("all")}
						className={cn(
							"px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200",
							activeFilter === "all"
								? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
								: "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
						)}
					>
						All
					</button>
					<button
						onClick={() => handleFilterChange("high-risk")}
						className={cn(
							"px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200",
							activeFilter === "high-risk"
								? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
								: "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
						)}
					>
						High Risk
					</button>
					<button
						onClick={() => handleFilterChange("completed")}
						className={cn(
							"px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-200",
							activeFilter === "completed"
								? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
								: "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
						)}
					>
						Completed
					</button>
				</div>
			</div>

			{/* Right Side: Status Counts */}
			<div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
				<span className="flex items-center gap-1.5">
					<span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
					{criticalCount} Critical
				</span>
				<span className="flex items-center gap-1.5">
					<span className="w-2 h-2 rounded-full bg-emerald-500"></span>
					{totalCount} Total Analyzed
				</span>
			</div>
		</div>
	);
}
