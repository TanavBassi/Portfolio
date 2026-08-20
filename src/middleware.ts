import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// A second, Edge-safe NextAuth instance built only from the config half
// that has no Prisma/bcrypt in it — see auth.config.ts. The `authorized`
// callback there does the actual /admin gating.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/admin/:path*"],
};
