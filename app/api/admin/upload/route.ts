import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel refuses requests over 4.5 MB

// What each file must start with, so a renamed file can't pass as an image
const TYPES: Record<string, { ext: string; starts: (b: Buffer) => boolean }> = {
  "image/png": { ext: "png", starts: (b) => b.subarray(1, 4).toString() === "PNG" },
  "image/jpeg": { ext: "jpg", starts: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/webp": { ext: "webp", starts: (b) => b.subarray(8, 12).toString() === "WEBP" },
  "application/pdf": { ext: "pdf", starts: (b) => b.subarray(0, 4).toString() === "%PDF" },
};

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Stores a file and returns its address: images on Cloudinary if it's set up, otherwise in the database. */
export async function POST(req: NextRequest) {
  if (!(await auth())) return fail("Sign in again to upload.", 401);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Choose a file first.", 400);
  if (file.size > MAX_BYTES) return fail("That file is over 4 MB. Make it smaller and try again.", 400);

  const data = Buffer.from(await file.arrayBuffer());
  const kind = TYPES[file.type];
  if (!kind?.starts(data)) return fail("Use a PNG, JPG or WebP image, or a PDF.", 400);

  try {
    if (file.type !== "application/pdf" && isCloudinaryConfigured()) {
      const folder = String(form?.get("folder") ?? "misc").replace(/[^a-z0-9-]/gi, "");
      return NextResponse.json({ url: await uploadToCloudinary(data, folder) });
    }
    const base = file.name.replace(/\.[^.]*$/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";
    const name = `${base}.${kind.ext}`;
    const { id } = await prisma.upload.create({ data: { name, type: file.type, data }, select: { id: true } });
    return NextResponse.json({ url: `/files/${id}/${name}` });
  } catch (err) {
    console.error(err);
    return fail("The file wasn't saved. Try again.", 502);
  }
}
