import { NextRequest, NextResponse } from "next/server";
import { hasDatabase, prisma } from "@/lib/prisma";
import { clientIp, tooMany } from "@/lib/rate-limit";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const name = text(body?.name);
  const email = text(body?.email);
  const message = text(body?.message);

  // People can't see this field, so only bots fill it in. Let them think it worked.
  if (text(body?.website)) return NextResponse.json({ ok: true });

  if (!name || !email || !message) return fail("Fill in your name, email and message.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Check your email address.", 400);
  if (name.length > 100 || email.length > 200) return fail("That name or email is too long.", 400);
  if (message.length > 5000) return fail("Keep your message under 5,000 characters.", 400);

  const unavailable = "The form isn't working right now. Use the email address on this page instead.";
  if (!hasDatabase) return fail(unavailable, 503);
  if (tooMany(`contact:${clientIp(req)}`, 5, 10)) return fail("Too many messages. Try again in 10 minutes.", 429);

  try {
    await prisma.contactMessage.create({ data: { name, email, message } });
  } catch (err) {
    console.error(err);
    return fail(unavailable, 503);
  }
  return NextResponse.json({ ok: true });
}
