import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export const hasDatabase = Boolean(process.env.DATABASE_URL);

// One client per process: hot reloads would otherwise open new connections
// until the database runs out.
const store = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  store.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== "production") store.prisma = prisma;
