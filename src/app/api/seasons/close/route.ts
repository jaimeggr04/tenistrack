import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin, verifyRequest } from "@/lib/api-auth";
import { closeActiveSeason } from "@/lib/server/close-season";

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyRequest(req);
    await requireAdmin(decoded.uid);
    const result = await closeActiveSeason();
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
