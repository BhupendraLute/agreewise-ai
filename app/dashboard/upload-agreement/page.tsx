"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Upload, FileText, CheckCircle2, Shield, Zap, Brain, Lock, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAgreementUpload } from "@/hooks/use-agreement-upload";

export default function UploadPage() {
	const {
		mode,
		setMode,
		file,
		setFile,
		rawText,
		setRawText,
		loading,
		step,
		error,
		dragActive,
		redirecting,
		handleSubmit,
		handleDragOver,
		handleDragLeave,
		handleDrop,
		steps,
	} = useAgreementUpload();

	return (
		<div className="w-full mx-auto max-w-4xl py-10 px-4 space-y-10 animate-fade-in">
			{/* Custom inline animations for stepper */}
			<style jsx global>{`
				@keyframes pulse-ring {
					0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(15, 23, 42, 0.4); }
					70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(15, 23, 42, 0); }
					100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(15, 23, 42, 0); }
				}
				.step-active-pulse {
					animation: pulse-ring 2s infinite ease-in-out;
				}
			`}</style>

			{/* Header */}
			<div className="text-center space-y-4 max-w-2xl mx-auto">
				<h1 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
					Upload Agreement
				</h1>
				<p className="text-lg md:text-xl font-medium text-slate-600 dark:text-slate-400">
					Translate complexity into clarity.
				</p>
				<p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
					Our AI breaks down complex legal jargon into plain language, highlighting risks, rights, and obligations in seconds.
				</p>
			</div>

			{/* Progress Stepper */}
			{(loading || step > 0) && (
				<div className="relative flex justify-between items-center px-4 max-w-2xl mx-auto py-4">
					<div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
					
					{steps.map((s) => {
						const isCompleted = step > s.id || (step === 4 && s.id === 4);
						const isActive = step === s.id;
						
						return (
							<div key={s.id} className="relative z-10 flex flex-col items-center">
								<div
									className={cn(
										"w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
										isCompleted
											? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950"
											: isActive
											? "bg-white border-slate-900 text-slate-900 step-active-pulse dark:bg-slate-950 dark:border-white dark:text-white"
											: "bg-slate-100 border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-500"
									)}
								>
									{isCompleted ? (
										<Check className="h-5 w-5 stroke-[2.5]" />
									) : isActive ? (
										<Loader2 className="h-5 w-5 animate-spin" />
									) : (
										<span className="text-sm font-semibold">{s.id}</span>
									)}
								</div>
								<span
									className={cn(
										"mt-2 text-xs font-semibold uppercase tracking-wider",
										isCompleted || isActive
											? "text-slate-900 dark:text-white"
											: "text-slate-400 dark:text-slate-600"
									)}
								>
									{s.label}
								</span>
							</div>
						);
					})}
				</div>
			)}

			{/* Central Card with Tabs */}
			<div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden flex flex-col transition-all duration-300">
				
				{/* Tab Headers */}
				<div className="flex border-b border-slate-200 dark:border-slate-800">
					<button
						onClick={() => setMode("pdf")}
						disabled={loading}
						className={cn(
							"flex-1 py-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 flex items-center justify-center gap-2",
							mode === "pdf"
								? "border-slate-900 text-slate-900 bg-slate-50/50 dark:bg-slate-950/20 dark:border-white dark:text-white"
								: "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50/30"
						)}
					>
						<Upload className="h-4 w-4" />
						<span>Upload File</span>
					</button>
					<button
						onClick={() => setMode("text")}
						disabled={loading}
						className={cn(
							"flex-1 py-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all duration-200 flex items-center justify-center gap-2",
							mode === "text"
								? "border-slate-900 text-slate-900 bg-slate-50/50 dark:bg-slate-950/20 dark:border-white dark:text-white"
								: "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50/30"
						)}
					>
						<FileText className="h-4 w-4" />
						<span>Paste Text</span>
					</button>
				</div>

				{/* Tab Content: PDF */}
				{mode === "pdf" && (
					<div className="p-6 md:p-8">
						<div
							className={cn(
								"border-2 border-dashed rounded-xl flex flex-col items-center justify-center py-16 px-6 text-center space-y-6 cursor-pointer relative transition-all duration-300 group",
								dragActive
									? "border-slate-900 bg-slate-50/50 dark:border-white dark:bg-slate-950/20"
									: "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600"
							)}
							onDragOver={handleDragOver}
							onDragLeave={handleDragLeave}
							onDrop={handleDrop}
						>
							<div className="w-16 h-16 rounded-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400 dark:text-slate-600 group-hover:scale-110 transition-transform duration-300">
								<Upload className="h-8 w-8 text-slate-500" />
							</div>
							
							<div className="space-y-1">
								<p className="text-base font-semibold text-slate-900 dark:text-white">
									Drag & drop your agreement here
								</p>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Supported formats: PDF (Max 25MB)
								</p>
							</div>

							<input
								type="file"
								accept="application/pdf"
								disabled={loading}
								onChange={(e) => setFile(e.target.files?.[0] || null)}
								className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
							/>
							
							<Button disabled={loading} variant="secondary" className="font-semibold text-xs py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200">
								Browse files
							</Button>
						</div>

						{file && (
							<div className="mt-4 flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-100 dark:border-slate-800/80">
								<FileText className="h-5 w-5 text-slate-500" />
								<div className="flex-1 min-w-0">
									<p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
										{file.name}
									</p>
									<p className="text-[10px] text-slate-500 dark:text-slate-400">
										{(file.size / (1024 * 1024)).toFixed(2)} MB
									</p>
								</div>
								<button
									onClick={() => setFile(null)}
									className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
								>
									Remove
								</button>
							</div>
						)}
					</div>
				)}

				{/* Tab Content: Paste Text */}
				{mode === "text" && (
					<div className="p-6 md:p-8 space-y-4">
						<div className="space-y-2">
							<label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
								Agreement Content
							</label>
							<textarea
								value={rawText}
								disabled={loading}
								onChange={(e) => setRawText(e.target.value)}
								placeholder="Paste your legal document text here for instant analysis..."
								className="w-full h-72 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 rounded-lg p-4 font-normal text-sm focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-white resize-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600"
							/>
						</div>
					</div>
				)}

				{/* Action Submit Button */}
				<div className="px-6 md:px-8 pb-8 flex flex-col items-center">
					<Button
						onClick={handleSubmit}
						disabled={loading}
						className="w-full max-w-xs bg-slate-950 hover:bg-slate-900 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 px-8 py-6 rounded-lg font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 group"
					>
						{loading ? (
							<>
								<Loader2 className="h-4 w-4 animate-spin text-white dark:text-slate-950" />
								<span>Processing...</span>
							</>
						) : (
							<>
								<span>Analyze Agreement</span>
								<Zap className="h-4 w-4 fill-white dark:fill-slate-950 group-hover:scale-110 transition-transform" />
							</>
						)}
					</Button>

					{/* Error Messaging */}
					{error && (
						<p className="mt-4 text-xs font-semibold text-rose-600 dark:text-rose-400">
							{error}
						</p>
					)}

					{redirecting && (
						<p className="mt-4 text-xs text-slate-500 dark:text-slate-400 animate-pulse">
							Analysis completed! Redirecting to the details page...
						</p>
					)}
				</div>

				{/* Footer Details */}
				<div className="px-6 md:px-8 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-slate-500 dark:text-slate-400">
					<div className="flex items-center gap-2">
						<Lock className="h-4 w-4 text-slate-400" />
						<span className="text-[11px] font-semibold">Bank-level 256-bit encryption</span>
					</div>
					<div className="flex items-center gap-4">
						<span className="text-[11px]">
							Processing in: <span className="font-bold text-slate-900 dark:text-white">Secure Environment</span>
						</span>
					</div>
				</div>
			</div>

			{/* Bento Info Grid */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				{/* Bento Item 1 */}
				<div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-3">
					<div className="w-10 h-10 rounded bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
						<Shield className="h-5 w-5" />
					</div>
					<h3 className="font-bold text-base text-slate-900 dark:text-white">Privacy First</h3>
					<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
						Documents are encrypted and used only for analysis. We never train our AI on your sensitive corporate data.
					</p>
				</div>

				{/* Bento Item 2 */}
				<div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-3">
					<div className="w-10 h-10 rounded bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
						<Zap className="h-5 w-5" />
					</div>
					<h3 className="font-bold text-base text-slate-900 dark:text-white">Rapid Insight</h3>
					<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
						From 50-page contracts to 1-page NDAs, get a comprehensive summary and risk score in under 30 seconds.
					</p>
				</div>

				{/* Bento Item 3 */}
				<div className="bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-3">
					<div className="w-10 h-10 rounded bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
						<Brain className="h-5 w-5" />
					</div>
					<h3 className="font-bold text-base text-slate-900 dark:text-white">Context Aware</h3>
					<p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
						Our legal models understand jurisdictional nuances and standard market terms across multiple sectors.
					</p>
				</div>
			</div>

			{/* Footer */}
			<footer className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
				<p>© 2026 AgreeWise. Part of the LexCompliance Ecosystem.</p>
				<div className="flex gap-6 font-semibold uppercase tracking-wider">
					<a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
					<a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
					<a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Cookie Settings</a>
				</div>
			</footer>
		</div>
	);
}
