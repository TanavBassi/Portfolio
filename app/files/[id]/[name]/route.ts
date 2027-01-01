import { prisma } from "@/lib/prisma";

/** Serves a file uploaded in the dashboard. Files never change, so browsers and the CDN keep them. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id } = await params;
  const file = await prisma.upload.findUnique({ where: { id } });
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.data, {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
