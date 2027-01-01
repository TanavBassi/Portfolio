import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const url = process.env.DATABASE_URL ?? "";
export const hasDatabase = Boolean(url);

// One client per process: hot reloads would otherwise open new connections until
// the database runs out. A changed DATABASE_URL gets a new client.
const store = globalThis as unknown as { db?: { url: string; client: PrismaClient } };

function connect() {
  // "require" already checks the certificate; the full name avoids a warning on every start
  const connectionString = url.replace("sslmode=require", "sslmode=verify-full");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 5 }) });
}

if (store.db && store.db.url !== url) {
  void store.db.client.$disconnect();
  store.db = undefined;
}
export const prisma = store.db?.client ?? connect();
if (process.env.NODE_ENV !== "production") store.db = { url, client: prisma };
