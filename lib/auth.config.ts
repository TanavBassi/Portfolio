import type { NextAuthConfig } from "next-auth";

// The part of the auth setup that proxy.ts needs. The session is a signed
// cookie, so checking it takes no database call.
export const authConfig: NextAuthConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized: ({ auth, request }) => request.nextUrl.pathname === "/admin/login" || !!auth,
  },
};
