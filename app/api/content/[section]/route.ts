import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasDatabase } from "@/lib/prisma";
import { InputError } from "@/lib/content/registry";
import { deleteFromSection, readSection, UnknownSectionError, writeSection } from "@/lib/content/read-write";

type Context = { params: Promise<{ section: string }> };

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

function explain(err: unknown) {
  if (!hasDatabase) return fail("No database is connected yet. See README.md.", 503);
  if (err instanceof UnknownSectionError) return fail(err.message, 404);
  if (err instanceof InputError) return fail(err.message, 400);
  const code = (err as { code?: string } | null)?.code;
  if (code === "P2025") return fail("That entry no longer exists. Reload the page.", 404);
  if (code === "P2002") return fail("There is already an entry with that name.", 409);
  if (code === "P2003") return fail("This category still has skills in it. Move or delete them first.", 409);
  console.error(err);
  return fail("The database couldn't do that. Try again.", 500);
}

/** Anyone can read a section. */
export async function GET(_req: NextRequest, { params }: Context) {
  try {
    return NextResponse.json(await readSection((await params).section));
  } catch (err) {
    return explain(err);
  }
}

/** Only the admin can change one. The public page is rebuilt on its next visit. */
export async function PUT(req: NextRequest, { params }: Context) {
  if (!(await auth())) return fail("Sign in again to save.", 401);
  try {
    const saved = await writeSection((await params).section, await req.json().catch(() => null));
    revalidatePath("/");
    return NextResponse.json(saved);
  } catch (err) {
    return explain(err);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  if (!(await auth())) return fail("Sign in again to delete.", 401);
  const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== "string") return fail("Missing id", 400);
  try {
    await deleteFromSection((await params).section, body.id);
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return explain(err);
  }
}
