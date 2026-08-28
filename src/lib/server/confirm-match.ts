import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { calculateElo, didWin } from "@/lib/elo";
import { evaluateNewBadges } from "@/lib/badges";
import { generateComment } from "@/lib/picante";
import { AuthError } from "@/lib/api-auth";

export async function confirmMatch(matchId: string, requesterUid: string) {
  const db = adminDb();
  const matchRef = db.collection("matches").doc(matchId);

  return db.runTransaction(async (tx) => {
    const matchSnap = await tx.get(matchRef);
    if (!matchSnap.exists) throw new AuthError("Partido no encontrado.", 404);
    const match = matchSnap.data()!;

    if (match.status !== "pending") {
      throw new AuthError("Este partido ya no está pendiente.", 409);
    }
    const opponent = match.proposedBy === match.playerA ? match.playerB : match.playerA;
    if (requesterUid !== opponent) {
      throw new AuthError(
        "Solo el rival puede confirmar el resultado de este partido.",
        403,
      );
    }

    const refA = db.collection("users").doc(match.playerA);
    const refB = db.collection("users").doc(match.playerB);
    const [snapA, snapB] = await Promise.all([tx.get(refA), tx.get(refB)]);
    const userA = snapA.data()!;
    const userB = snapB.data()!;

    const winnerSide: "a" | "b" = didWin(match.setsA, match.setsB);
    const winnerUid = winnerSide === "a" ? match.playerA : match.playerB;

    const global = calculateElo(userA.eloRating, userB.eloRating, winnerSide === "a" ? 1 : 0);
    const season = calculateElo(userA.seasonElo, userB.seasonElo, winnerSide === "a" ? 1 : 0);

    const winnerBefore = winnerSide === "a" ? userA : userB;
    const loserBefore = winnerSide === "a" ? userB : userA;
    const winnerMatchesPlayed = (winnerBefore.matchesPlayed ?? 0) + 1;
    const winnerStreakAfterWin =
      (winnerBefore.currentStreak ?? 0) > 0 ? winnerBefore.currentStreak + 1 : 1;

    const setsWinner = winnerSide === "a" ? match.setsA : match.setsB;
    const setsLoser = winnerSide === "a" ? match.setsB : match.setsA;

    const newBadges = evaluateNewBadges({
      winnerMatchesPlayed,
      winnerStreakAfterWin,
      winnerEloBefore: winnerBefore.eloRating,
      loserEloBefore: loserBefore.eloRating,
      setsWinner,
      setsLoser,
      alreadyOwned: winnerBefore.badges ?? [],
    });

    const comment = generateComment(
      winnerBefore.name,
      loserBefore.name,
      setsWinner,
      setsLoser,
    );

    tx.update(refA, {
      eloRating: global.eloA,
      seasonElo: season.eloA,
      matchesPlayed: FieldValue.increment(1),
      wins: FieldValue.increment(winnerSide === "a" ? 1 : 0),
      losses: FieldValue.increment(winnerSide === "a" ? 0 : 1),
      currentStreak:
        winnerSide === "a"
          ? winnerStreakAfterWin
          : (userA.currentStreak ?? 0) <= 0
            ? (userA.currentStreak ?? 0) - 1
            : -1,
      ...(winnerSide === "a" && newBadges.length
        ? { badges: FieldValue.arrayUnion(...newBadges) }
        : {}),
    });

    tx.update(refB, {
      eloRating: global.eloB,
      seasonElo: season.eloB,
      matchesPlayed: FieldValue.increment(1),
      wins: FieldValue.increment(winnerSide === "b" ? 1 : 0),
      losses: FieldValue.increment(winnerSide === "b" ? 0 : 1),
      currentStreak:
        winnerSide === "b"
          ? winnerStreakAfterWin
          : (userB.currentStreak ?? 0) <= 0
            ? (userB.currentStreak ?? 0) - 1
            : -1,
      ...(winnerSide === "b" && newBadges.length
        ? { badges: FieldValue.arrayUnion(...newBadges) }
        : {}),
    });

    tx.update(matchRef, {
      status: "confirmed",
      confirmedBy: requesterUid,
      winner: winnerUid,
      eloABefore: userA.eloRating,
      eloBBefore: userB.eloRating,
      eloAAfter: global.eloA,
      eloBAfter: global.eloB,
      eloDelta: global.delta,
      comment,
      newBadges,
    });

    return { winnerUid, comment, newBadges, eloDelta: global.delta };
  });
}
