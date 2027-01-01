import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma gives up after 5 seconds, which is too short for a sleeping database or a slow connection
const url = process.env.DATABASE_URL;
const patient = url && !url.includes("connect_timeout") ? `${url}${url.includes("?") ? "&" : "?"}connect_timeout=45` : url;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: patient },
});
