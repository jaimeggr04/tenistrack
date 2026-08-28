"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";

function fromSnap(id: string, data: DocumentData) {
  return { uid: id, ...(data as Omit<UserProfile, "uid">) };
}

export function useAllPlayers() {
  const [players, setPlayers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("eloRating", "desc"));
    return onSnapshot(q, (snap) => {
      setPlayers(snap.docs.map((d) => fromSnap(d.id, d.data())));
      setLoading(false);
    });
  }, []);

  return { players, loading };
}

export function usePlayer(uid: string | undefined) {
  const [player, setPlayer] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      /* eslint-disable react-hooks/set-state-in-effect -- resetting local
         state when the subscribed uid clears, not a derived-value effect */
      setPlayer(null);
      setLoading(false);
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    setLoading(true);
    return onSnapshot(doc(db, "users", uid), (snap) => {
      setPlayer(snap.exists() ? fromSnap(snap.id, snap.data()) : null);
      setLoading(false);
    });
  }, [uid]);

  return { player, loading };
}
