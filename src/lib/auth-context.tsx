"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { auth, db, githubProvider, googleProvider } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";
import { STARTING_ELO } from "@/lib/elo";

export type AuthProviderId = "github" | "google";

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  needsOnboarding: boolean;
  signIn: (providerId: AuthProviderId) => Promise<void>;
  signOutUser: () => Promise<void>;
  completeOnboarding: (username: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,18}[a-z0-9])?$/;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setError(null);
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
      // If `user` is set, the profile doc (if any) is picked up by the
      // onSnapshot effect below. A user with no profile doc yet is not an
      // error — it just means they haven't finished onboarding (picking a
      // username) — the UI shows that flow instead of provisioning here.
    });
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = onSnapshot(doc(db, "users", firebaseUser.uid), (snap) => {
      if (snap.exists()) {
        setProfile({ uid: snap.id, ...(snap.data() as Omit<UserProfile, "uid">) });
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [firebaseUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      loading,
      error,
      needsOnboarding: !loading && !!firebaseUser && !profile,
      signIn: async (providerId: AuthProviderId) => {
        setError(null);
        const provider = providerId === "google" ? googleProvider : githubProvider;
        try {
          await signInWithPopup(auth, provider);
        } catch (err) {
          const message =
            err instanceof Error && "code" in err && (err as { code: string }).code === "auth/popup-closed-by-user"
              ? null
              : "No se pudo iniciar sesión. Inténtalo de nuevo.";
          if (message) setError(message);
        }
      },
      signOutUser: () => firebaseSignOut(auth),
      completeOnboarding: async (rawUsername: string) => {
        if (!firebaseUser) throw new Error("No has iniciado sesión.");
        const username = rawUsername.trim().toLowerCase();
        if (!USERNAME_PATTERN.test(username)) {
          throw new Error(
            "El nombre de usuario debe tener 3-20 caracteres: minúsculas, números y guiones.",
          );
        }

        const allowSnap = await getDoc(doc(db, "allowlist", username));
        if (!allowSnap.exists()) {
          throw new Error(
            "Ese nombre de usuario no tiene invitación. Pide a un admin que te invite con ese nombre exacto.",
          );
        }
        if (allowSnap.data()?.claimedBy) {
          throw new Error("Ese nombre de usuario ya ha sido reclamado por otra persona.");
        }

        const batch = writeBatch(db);
        batch.set(doc(db, "users", firebaseUser.uid), {
          name: firebaseUser.displayName ?? username,
          username,
          avatarUrl: firebaseUser.photoURL ?? "",
          email: firebaseUser.email ?? "",
          eloRating: STARTING_ELO,
          seasonElo: STARTING_ELO,
          matchesPlayed: 0,
          wins: 0,
          losses: 0,
          currentStreak: 0,
          badges: [],
          createdAt: new Date().toISOString(),
        });
        batch.update(doc(db, "allowlist", username), {
          claimedBy: firebaseUser.uid,
          claimedAt: serverTimestamp(),
        });

        try {
          await batch.commit();
        } catch {
          throw new Error(
            "Ese nombre de usuario ya no está disponible. Prueba con otro o pide a un admin que confirme tu invitación.",
          );
        }
      },
    }),
    [firebaseUser, profile, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
