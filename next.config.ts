import type { NextConfig } from "next";
import path from "path";

// Turbopack auto-detects the project root by walking UP the filesystem for
// the first lockfile (package-lock.json, pnpm-lock.yaml, etc.). A stray,
// unrelated package-lock.json in this machine's home directory
// (C:\Users\HP\package-lock.json) sits above this project and gets picked
// up first, so Turbopack infers the wrong root — from there its internal
// font-loader module ("@vercel/turbopack-next/internal/font/google/font")
// can't resolve, breaking every next/font/google import.
// Pinning the root explicitly here stops the upward search at the right
// directory. See: https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack#root-directory
const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
