import type { NextAuthConfig } from "next-auth";

// Edge-safe half of the auth config — no Prisma, no bcrypt, nothing
// Node-only. This is the only piece middleware.ts is allowed to import,
// since middleware runs on the Edge Runtime by default.
//
// Session strategy is JWT, so "is this request authenticated" never
// needs a database call — the signed cookie is enough. The Credentials
// provider (which *does* need Prisma) only gets added in auth.ts, which
// nothing Edge-side ever imports.
export const authConfig: NextAuthConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isAdminRoute = pathname.startsWith("/admin");
      const isLoginRoute = pathname === "/admin/login";
      if (isAdminRoute && !isLoginRoute) return !!auth;
      return true;
    },
  },
};
