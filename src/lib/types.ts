export type Surface = "clay" | "hard" | "grass" | "indoor";

export type MatchStatus = "pending" | "confirmed" | "disputed";

export interface UserProfile {
  uid: string;
  name: string;
  username: string;
  avatarUrl: string;
  email: string;
  eloRating: number;
  seasonElo: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  currentStreak: number;
  badges: string[];
  isAdmin?: boolean;
  createdAt: string;
}

export interface SetScore {
  a: number;
  b: number;
}

export interface Match {
  id: string;
  playerA: string;
  playerB: string;
  setsA: number[];
  setsB: number[];
  winner: string | null;
  date: string;
  surface: Surface | null;
  status: MatchStatus;
  proposedBy: string;
  confirmedBy: string | null;
  seasonId: string;
  eloDelta: number | null;
  eloABefore: number | null;
  eloBBefore: number | null;
  eloAAfter: number | null;
  eloBAfter: number | null;
  comment: string | null;
  newBadges: string[];
  createdAt: string;
}

export interface Challenge {
  id: string;
  fromUid: string;
  toUid: string;
  proposedDate: string;
  note: string;
  status: "pending" | "accepted" | "declined" | "cancelled";
  createdAt: string;
}

export interface SeasonStanding {
  uid: string;
  name: string;
  seasonElo: number;
  rank: number;
}

export interface Season {
  id: string;
  label: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
  finalStandings: SeasonStanding[];
}
