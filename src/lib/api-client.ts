"use client";

import { auth } from "@/lib/firebase";

export class ApiError extends Error {}

/** Calls a same-origin API route with the current user's Firebase ID token. */
export async function authFetch<T>(
  path: string,
  body?: Record<string, unknown>,
  method: "POST" | "GET" = "POST",
): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new ApiError("No has iniciado sesión.");

  const token = await user.getIdToken();
  const res = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(json.error ?? `Error ${res.status}`);
  }
  return json as T;
}
