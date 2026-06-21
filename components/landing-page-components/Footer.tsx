import Link from "next/link";

const Footer = () => {
	return (
		<footer className="py-10 px-6 md:px-12 lg:px-20 border-t mt-10">
			<div className="flex flex-col md:flex-row justify-between items-center gap-4">
				<p className="text-sm text-muted-foreground">
					© {new Date().getFullYear()} AgreeWise. All rights reserved.
				</p>
				<div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
					<Link href="/privacy" className="hover:text-foreground hover:underline transition-colors">
						Privacy Policy
					</Link>
					<Link href="/terms" className="hover:text-foreground hover:underline transition-colors">
						Terms of Service
					</Link>
					<Link href="/cookie-settings" className="hover:text-foreground hover:underline transition-colors">
						Cookie Settings
					</Link>
					<Link href="/contact" className="hover:text-foreground hover:underline transition-colors">
						Contact
					</Link>
				</div>
			</div>
		</footer>
	);
};

export default Footer;

