import { NextRequest, NextResponse } from "next/server";
import { AuthError, verifyRequest } from "@/lib/api-auth";
import { adminDb } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyRequest(req);
    const { matchId } = await req.json();
    if (typeof matchId !== "string" || !matchId) {
      throw new AuthError("Falta matchId.", 400);
    }

    const matchRef = adminDb().collection("matches").doc(matchId);
    const snap = await matchRef.get();
    if (!snap.exists) throw new AuthError("Partido no encontrado.", 404);
    const match = snap.data()!;

    if (match.status !== "pending") {
      throw new AuthError("Este partido ya no está pendiente.", 409);
    }
    if (![match.playerA, match.playerB].includes(decoded.uid)) {
      throw new AuthError("No participas en este partido.", 403);
    }

    await matchRef.update({ status: "disputed" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
