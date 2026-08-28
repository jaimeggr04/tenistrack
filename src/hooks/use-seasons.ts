"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Season } from "@/lib/types";

function fromSnap(id: string, data: DocumentData): Season {
  return { id, ...(data as Omit<Season, "id">) };
}

export function useSeasons() {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "seasons"), orderBy("startDate", "desc"));
    return onSnapshot(q, (snap) => {
      setSeasons(snap.docs.map((d) => fromSnap(d.id, d.data())));
      setLoading(false);
    });
  }, []);

  const active = seasons.find((s) => s.active) ?? null;
  return { seasons, active, loading };
}
