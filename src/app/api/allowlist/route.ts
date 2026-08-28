import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin, verifyRequest } from "@/lib/api-auth";
import { adminDb } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyRequest(req);
    await requireAdmin(decoded.uid);

    const { username } = await req.json();
    if (typeof username !== "string" || !username.trim()) {
      throw new AuthError("Falta el nombre de usuario.", 400);
    }

    const id = username.trim().toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9-]{1,18}[a-z0-9])?$/.test(id)) {
      throw new AuthError(
        "El nombre de usuario debe tener 3-20 caracteres: minúsculas, números y guiones.",
        400,
      );
    }

    const existing = await adminDb().collection("allowlist").doc(id).get();
    if (existing.exists && existing.data()?.claimedBy) {
      throw new AuthError("Ese nombre de usuario ya ha sido reclamado.", 409);
    }

    await adminDb()
      .collection("allowlist")
      .doc(id)
      .set({ addedBy: decoded.uid, addedAt: new Date().toISOString(), claimedBy: null });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyRequest(req);
    await requireAdmin(decoded.uid);
    const snap = await adminDb().collection("allowlist").get();
    return NextResponse.json({
      entries: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
