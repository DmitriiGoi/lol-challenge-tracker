import type { ChallengeConfig, LocalPlayerChallenge } from "../lcu/types";
import { TRACKED_CHALLENGES, type TrackedChallenge } from "./tracked";

/** A tracked challenge joined with the player's live progress on it. */
export interface ResolvedChallenge {
  tracked: TrackedChallenge;
  challengeId: number;
  /** Champion ids already completed for this challenge. */
  completedIds: Set<number>;
}

/**
 * Resolve tracked challenges against the live catalog + player progress.
 *
 * Matching is by lowercase substring on the catalog name/description. The first
 * catalog entry that matches a tracked challenge's `nameMatchers` wins; if
 * several match, prefer the one with the largest completed set (collection
 * challenges carry many completed ids, unlike unrelated same-named entries).
 */
export function resolveTrackedChallenges(
  catalog: ChallengeConfig[],
  progress: LocalPlayerChallenge[]
): ResolvedChallenge[] {
  const progressById = new Map(progress.map((p) => [p.challengeId, p]));
  const resolved: ResolvedChallenge[] = [];

  for (const tracked of TRACKED_CHALLENGES) {
    const candidates = catalog.filter((c) => matchesName(c, tracked));
    if (candidates.length === 0) continue;

    let best: { id: number; completed: Set<number> } | null = null;
    for (const c of candidates) {
      const completed = new Set(progressById.get(c.id)?.completedIds ?? []);
      if (best === null || completed.size > best.completed.size) {
        best = { id: c.id, completed };
      }
    }
    if (best) {
      resolved.push({
        tracked,
        challengeId: best.id,
        completedIds: best.completed,
      });
    }
  }

  return resolved;
}

function matchesName(config: ChallengeConfig, tracked: TrackedChallenge): boolean {
  const haystack = `${config.name} ${config.description}`.toLowerCase();
  return tracked.nameMatchers.some((m) => haystack.includes(m));
}

/** How a given champion relates to a single tracked challenge. */
export interface ChampionChallengeStatus {
  key: string;
  label: string;
  /** true = already completed on this champion; false = picking would progress it. */
  done: boolean;
}

/**
 * For a champion, split the tracked challenges into "already done on this champ"
 * vs. "picking this champ would progress it". Challenges with no completion data
 * are treated as not-done (they'd progress), which is the safe default for the
 * "should I pick this?" prompt.
 */
export function championStatus(
  championId: number,
  resolved: ResolvedChallenge[]
): { progresses: ChampionChallengeStatus[]; done: ChampionChallengeStatus[] } {
  const progresses: ChampionChallengeStatus[] = [];
  const done: ChampionChallengeStatus[] = [];

  for (const r of resolved) {
    const isDone = r.completedIds.has(championId);
    const entry: ChampionChallengeStatus = {
      key: r.tracked.key,
      label: r.tracked.label,
      done: isDone,
    };
    (isDone ? done : progresses).push(entry);
  }

  return { progresses, done };
}
