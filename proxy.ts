import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const authProxy = withAuth(
	function proxy(req) {
		const { pathname } = req.nextUrl;
		const token = req.nextauth.token;
		if (
			token &&
			(pathname.startsWith("/auth/signin") ||
				pathname.startsWith("/auth/signup"))
		) {
			return NextResponse.redirect(new URL("/dashboard", req.url));
		}

		return NextResponse.next();
	},
	{
		pages: {
			signIn: "/auth/signin",
		},
	}
);

export { authProxy as default, authProxy as proxy };

export const config = {
	matcher: ["/dashboard/:path*", "/upload-agreement"],
};
