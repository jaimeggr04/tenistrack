"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Match } from "@/lib/types";

function fromSnap(id: string, data: DocumentData): Match {
  return { id, ...(data as Omit<Match, "id">) };
}

function mergeById(a: Match[], b: Match[]): Match[] {
  const map = new Map<string, Match>();
  for (const m of [...a, ...b]) map.set(m.id, m);
  return [...map.values()].sort((x, y) => (x.date < y.date ? 1 : -1));
}

/** All matches (any status) where the given user played, newest first. */
export function useMatchesForUser(uid: string | undefined) {
  const [asA, setAsA] = useState<Match[]>([]);
  const [asB, setAsB] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      /* eslint-disable react-hooks/set-state-in-effect -- resetting local
         state when the subscribed uid clears (e.g. on sign-out), not a
         derived-value effect */
      setAsA([]);
      setAsB([]);
      setLoading(false);
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    setLoading(true);
    const qA = query(collection(db, "matches"), where("playerA", "==", uid));
    const qB = query(collection(db, "matches"), where("playerB", "==", uid));
    let doneA = false;
    let doneB = false;
    const unsubA = onSnapshot(qA, (snap) => {
      setAsA(snap.docs.map((d) => fromSnap(d.id, d.data())));
      doneA = true;
      if (doneA && doneB) setLoading(false);
    });
    const unsubB = onSnapshot(qB, (snap) => {
      setAsB(snap.docs.map((d) => fromSnap(d.id, d.data())));
      doneB = true;
      if (doneA && doneB) setLoading(false);
    });
    return () => {
      unsubA();
      unsubB();
    };
  }, [uid]);

  const matches = useMemo(() => mergeById(asA, asB), [asA, asB]);
  return { matches, loading };
}

/** Global feed of confirmed matches for the dashboard. */
export function useRecentConfirmedMatches(count = 20) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "matches"),
      where("status", "==", "confirmed"),
      orderBy("date", "desc"),
      limit(count),
    );
    return onSnapshot(q, (snap) => {
      setMatches(snap.docs.map((d) => fromSnap(d.id, d.data())));
      setLoading(false);
    });
  }, [count]);

  return { matches, loading };
}
