import { useEffect, useRef, useState } from "react";
import { LcuClient } from "../lcu/client";
import { localPlayerChampionId } from "../challenges/champSelect";
import {
  championStatus,
  resolveTrackedChallenges,
  type ChampionChallengeStatus,
  type ResolvedChallenge,
} from "../challenges/logic";

export type TrackerPhase =
  | "connecting"
  | "no-client"
  | "idle" // connected, not in champ select
  | "champ-select";

export interface TrackerState {
  phase: TrackerPhase;
  championId: number;
  progresses: ChampionChallengeStatus[];
  done: ChampionChallengeStatus[];
  error?: string;
}

const POLL_MS = 1500;

/**
 * Owns the LCU connection and polling loop. Resolves the tracked challenges once
 * per connection, then polls champ select and maps the local player's current
 * champion to its challenge status.
 */
export function useChallengeTracker(): TrackerState {
  const [state, setState] = useState<TrackerState>({
    phase: "connecting",
    championId: 0,
    progresses: [],
    done: [],
  });

  const clientRef = useRef(new LcuClient());
  const resolvedRef = useRef<ResolvedChallenge[]>([]);

  useEffect(() => {
    let cancelled = false;
    const client = clientRef.current;

    async function ensureResolved(): Promise<void> {
      if (resolvedRef.current.length > 0) return;
      const [catalog, progress] = await Promise.all([
        client.getChallengeConfig(),
        client.getLocalPlayerChallenges(),
      ]);
      resolvedRef.current = resolveTrackedChallenges(catalog, progress);
    }

    async function tick(): Promise<void> {
      try {
        if (!client.connected) {
          const ok = await client.connect();
          if (!ok) {
            if (!cancelled) setState((s) => ({ ...s, phase: "no-client" }));
            return;
          }
          resolvedRef.current = [];
        }

        await ensureResolved();

        const session = await client.getChampSelectSession();
        if (!session) {
          if (!cancelled)
            setState({
              phase: "idle",
              championId: 0,
              progresses: [],
              done: [],
            });
          return;
        }

        const championId = localPlayerChampionId(session);
        const { progresses, done } = championId
          ? championStatus(championId, resolvedRef.current)
          : { progresses: [], done: [] };

        if (!cancelled)
          setState({ phase: "champ-select", championId, progresses, done });
      } catch (err) {
        if (!cancelled)
          setState((s) => ({ ...s, error: String(err) }));
      }
    }

    void tick();
    const timer = setInterval(() => void tick(), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return state;
}
