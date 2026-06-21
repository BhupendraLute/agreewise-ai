"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";

interface DeleteAgreementButtonProps {
	agreementId: string;
	agreementTitle: string;
}

export function DeleteAgreementButton({ agreementId, agreementTitle }: DeleteAgreementButtonProps) {
	const router = useRouter();
	const [deleting, setDeleting] = useState(false);

	async function handleDelete() {
		setDeleting(true);
		try {
			const res = await fetch(`/api/agreements/${agreementId}`, {
				method: "DELETE",
			});

			if (res.ok) {
				router.refresh();
			} else {
				console.error("Failed to delete agreement");
			}
		} catch (error) {
			console.error("Error deleting agreement:", error);
		} finally {
			setDeleting(false);
		}
	}

	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button
					size="icon"
					variant="ghost"
					className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full transition-colors"
					title="Delete Agreement"
				>
					<Trash2 className="h-4 w-4" />
				</Button>
			</AlertDialogTrigger>

			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete Agreement</AlertDialogTitle>
					<AlertDialogDescription>
						Are you sure you want to delete <b>{agreementTitle}</b>? This action cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
					<AlertDialogAction
						onClick={(e) => {
							e.preventDefault();
							handleDelete();
						}}
						disabled={deleting}
						className="bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-650 dark:hover:bg-rose-700 flex items-center gap-2"
					>
						{deleting ? (
							<>
								<Loader2 className="h-3.5 w-3.5 animate-spin" />
								<span>Deleting...</span>
							</>
						) : (
							"Delete"
						)}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
