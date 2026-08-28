import "server-only";
import { adminDb } from "@/lib/firebase-admin";
import { STARTING_ELO } from "@/lib/elo";
import { currentQuarterId, currentQuarterLabel } from "@/lib/season";
import { AuthError } from "@/lib/api-auth";
import type { SeasonStanding } from "@/lib/types";

export async function closeActiveSeason() {
  const db = adminDb();
  const seasonsRef = db.collection("seasons");
  const usersRef = db.collection("users");

  const activeSnap = await seasonsRef.where("active", "==", true).limit(1).get();
  const usersSnap = await usersRef.get();

  const standings: SeasonStanding[] = usersSnap.docs
    .map((d) => ({
      uid: d.id,
      name: d.data().name as string,
      seasonElo: (d.data().seasonElo as number) ?? STARTING_ELO,
      rank: 0,
    }))
    .sort((a, b) => b.seasonElo - a.seasonElo)
    .map((s, i) => ({ ...s, rank: i + 1 }));

  const batch = db.batch();
  const now = new Date().toISOString();

  if (!activeSnap.empty) {
    batch.update(activeSnap.docs[0].ref, {
      active: false,
      endDate: now,
      finalStandings: standings,
    });
  }

  const newSeasonId = currentQuarterId();
  if (!activeSnap.empty && activeSnap.docs[0].id === newSeasonId) {
    throw new AuthError("La temporada actual ya está registrada como cerrada.", 409);
  }

  batch.set(seasonsRef.doc(newSeasonId), {
    label: currentQuarterLabel(),
    startDate: now,
    endDate: null,
    active: true,
    finalStandings: [],
  });

  for (const userDoc of usersSnap.docs) {
    batch.update(userDoc.ref, { seasonElo: STARTING_ELO });
  }

  await batch.commit();
  return { closedStandings: standings, newSeasonId };
}
