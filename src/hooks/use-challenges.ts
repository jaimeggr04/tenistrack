"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Challenge } from "@/lib/types";

function fromSnap(id: string, data: DocumentData): Challenge {
  return { id, ...(data as Omit<Challenge, "id">) };
}

function mergeById(a: Challenge[], b: Challenge[]): Challenge[] {
  const map = new Map<string, Challenge>();
  for (const c of [...a, ...b]) map.set(c.id, c);
  return [...map.values()].sort((x, y) =>
    x.proposedDate < y.proposedDate ? -1 : 1,
  );
}

export function useChallengesForUser(uid: string | undefined) {
  const [sent, setSent] = useState<Challenge[]>([]);
  const [received, setReceived] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      /* eslint-disable react-hooks/set-state-in-effect -- resetting local
         state when the subscribed uid clears (e.g. on sign-out), not a
         derived-value effect */
      setSent([]);
      setReceived([]);
      setLoading(false);
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    setLoading(true);
    const qFrom = query(
      collection(db, "challenges"),
      where("fromUid", "==", uid),
    );
    const qTo = query(collection(db, "challenges"), where("toUid", "==", uid));
    let doneFrom = false;
    let doneTo = false;
    const unsubFrom = onSnapshot(qFrom, (snap) => {
      setSent(snap.docs.map((d) => fromSnap(d.id, d.data())));
      doneFrom = true;
      if (doneFrom && doneTo) setLoading(false);
    });
    const unsubTo = onSnapshot(qTo, (snap) => {
      setReceived(snap.docs.map((d) => fromSnap(d.id, d.data())));
      doneTo = true;
      if (doneFrom && doneTo) setLoading(false);
    });
    return () => {
      unsubFrom();
      unsubTo();
    };
  }, [uid]);

  const challenges = useMemo(() => mergeById(sent, received), [sent, received]);
  return { challenges, loading };
}
