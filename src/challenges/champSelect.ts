import type { ChampSelectSession } from "../lcu/types";

/**
 * The champion the local player is currently committed to during champ select:
 * their locked pick if any, otherwise their hover (pick intent). Returns 0 when
 * nothing is selected yet.
 */
export function localPlayerChampionId(session: ChampSelectSession): number {
  const me = session.myTeam.find(
    (p) => p.cellId === session.localPlayerCellId
  );
  if (!me) return 0;
  return me.championId || me.championPickIntent || 0;
}
