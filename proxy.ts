import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const ready = Boolean(process.env.DATABASE_URL && process.env.AUTH_SECRET);

// Sends anyone who isn't signed in from /admin to the login page
export default ready
  ? NextAuth(authConfig).auth
  : () =>
      new NextResponse(
        "The admin dashboard isn't set up yet.\n\nCopy .env.example to .env, fill in DATABASE_URL and AUTH_SECRET, then follow \"Set up the backend\" in README.md.",
        { status: 503 },
      );

export const config = { matcher: ["/admin/:path*"] };
