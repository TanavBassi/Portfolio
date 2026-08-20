import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteFromSection, readSection, writeSection, UnknownSectionError } from "@/lib/content/read-write";

type RouteContext = { params: Promise<{ section: string }> };

// The single entrance for every section's content — public reads,
// admin-gated writes. See the blueprint artifact for the full picture.

export async function GET(_req: NextRequest, { params }: RouteContext) {
  const { section } = await params;

  try {
    const data = await readSection(section);
    if (data === null) {
      return NextResponse.json(
        { error: `No content saved yet for "${section}"` },
        { status: 404 }
      );
    }
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof UnknownSectionError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    throw err;
  }
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { section } = await params;
  const body = await req.json();

  try {
    const result = await writeSection(section, body);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof UnknownSectionError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    throw err;
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { section } = await params;
  const { id } = (await req.json()) as { id?: string };
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    await deleteFromSection(section, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof UnknownSectionError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    throw err;
  }
}
