import "server-only";
import type { NextRequest } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function verifyRequest(req: NextRequest) {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) throw new AuthError("Falta el token de autenticación.");

  try {
    return await adminAuth().verifyIdToken(token);
  } catch {
    throw new AuthError("Token inválido o caducado.");
  }
}

export async function requireAdmin(uid: string) {
  const envAdmins = (process.env.ADMIN_UIDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (envAdmins.includes(uid)) return;

  const snap = await adminDb().collection("users").doc(uid).get();
  if (snap.exists && snap.data()?.isAdmin) return;

  throw new AuthError("Esta acción requiere permisos de administrador.", 403);
}
