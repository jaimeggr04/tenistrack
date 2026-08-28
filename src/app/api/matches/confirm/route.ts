import { NextRequest, NextResponse } from "next/server";
import { AuthError, verifyRequest } from "@/lib/api-auth";
import { confirmMatch } from "@/lib/server/confirm-match";

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyRequest(req);
    const { matchId } = await req.json();
    if (typeof matchId !== "string" || !matchId) {
      throw new AuthError("Falta matchId.", 400);
    }

    const result = await confirmMatch(matchId, decoded.uid);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
