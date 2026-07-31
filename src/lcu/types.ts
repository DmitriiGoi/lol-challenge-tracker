// Types for the (unofficial) League Client Update (LCU) REST API endpoints we use.
// These are a pragmatic subset — the LCU returns much more than we model here.

/** Credentials extracted from the running League client, used for LCU REST calls. */
export interface LcuCredentials {
  /** Loopback port the LCU REST server listens on (--app-port). */
  port: number;
  /** Remoting auth token (--remoting-auth-token); used as HTTP Basic password with user "riot". */
  authToken: string;
}

// ---------------------------------------------------------------------------
// /lol-champ-select/v1/session
// ---------------------------------------------------------------------------

export interface ChampSelectSession {
  /** Cell id of the local player within `myTeam`. */
  localPlayerCellId: number;
  myTeam: ChampSelectPlayer[];
  theirTeam: ChampSelectPlayer[];
  actions: ChampSelectAction[][];
  timer?: {
    phase: string;
    adjustedTimeLeftInPhase: number;
  };
}

export interface ChampSelectPlayer {
  cellId: number;
  /** Champion the player has locked in (0 until locked). */
  championId: number;
  /** Champion the player is currently hovering (0 if none). */
  championPickIntent: number;
  assignedPosition: string;
  summonerId: number;
}

export interface ChampSelectAction {
  id: number;
  actorCellId: number;
  championId: number;
  type: "ban" | "pick" | string;
  completed: boolean;
  isInProgress: boolean;
}

// ---------------------------------------------------------------------------
// /lol-challenges/v1/challenges/local-player
// ---------------------------------------------------------------------------

/**
 * Per-challenge progress for the local player. The LCU returns a map keyed by
 * challenge id (as a string). Collection challenges additionally expose the set
 * of ids (champion ids, for champion-collection challenges) already completed.
 *
 * NOTE: The exact field name for the completed set (`completedIds` vs.
 * `availableIds`) must be confirmed against a live client via Rift Explorer;
 * see `client.ts#fetchCollectionCompletion`.
 */
export interface LocalPlayerChallenge {
  challengeId: number;
  /** Current numeric value (e.g. number of champions completed). */
  currentValue: number;
  /** Highest level reached: NONE / IRON / BRONZE / ... / CHALLENGER / MASTER. */
  currentLevel: ChallengeLevel;
  /** Ids already completed for this collection challenge (champion ids). */
  completedIds?: number[];
  /** Next-level threshold, when present. */
  nextLevel?: ChallengeLevel;
  nextThreshold?: number;
}

export type ChallengeLevel =
  | "NONE"
  | "IRON"
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "PLATINUM"
  | "DIAMOND"
  | "MASTER"
  | "GRANDMASTER"
  | "CHALLENGER";

// ---------------------------------------------------------------------------
// /lol-challenges/v1/challenges/config (challenge metadata / catalog)
// ---------------------------------------------------------------------------

export interface ChallengeConfig {
  id: number;
  name: string;
  description: string;
  /** e.g. "COLLECTION", "EXPERTISE", "TEAMWORK", "VETERANCY", "IMAGINATION". */
  category?: string;
}
