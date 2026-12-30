import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAnalytics, isAnalyticsRange } from "@/lib/analytics";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rangeParam = req.nextUrl.searchParams.get("range") ?? "30d";
  const range = isAnalyticsRange(rangeParam) ? rangeParam : "30d";

  const data = await getAnalytics(range);
  return NextResponse.json(data);
}
