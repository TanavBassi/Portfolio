import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";

// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync("no such user", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      authorize: async ({ email, password }, req) => {
        if (typeof email !== "string" || typeof password !== "string") return null;
        if (tooMany(`login:${clientIp(req)}`, 10, 15)) return null;

        const admin = await prisma.adminUser.findUnique({ where: { email: email.trim().toLowerCase() } });
        const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
        return admin && valid ? { id: admin.id, email: admin.email } : null;
      },
    }),
  ],
});
