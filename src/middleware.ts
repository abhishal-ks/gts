import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

export function middleware(req: NextRequest) {
    const token = req.cookies.get("token")?.value;

    const adminPath = req.nextUrl.pathname.startsWith("/admin");

    if (!token && adminPath) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token && adminPath) {
        const user: any = verifyToken(token);

        if (user.role !== "admin") {
            return NextResponse.redirect(new URL("/", req.url));
        }
    }
}