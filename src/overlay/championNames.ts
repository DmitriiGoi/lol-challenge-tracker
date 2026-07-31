// Champion id -> display name, loaded lazily from Data Dragon (static CDN).
// Rendering falls back to "Champion #<id>" until the map is populated, so the
// overlay never blocks on the network.

const names = new Map<number, string>();

const DDRAGON_VERSIONS = "https://ddragon.leagueoflegends.com/api/versions.json";
const championsUrl = (version: string) =>
  `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`;

interface DDragonChampionEntry {
  key: string; // numeric champion id, as a string
  name: string;
}

interface DDragonChampionFile {
  data: Record<string, DDragonChampionEntry>;
}

/** Populate the champion-name map. Safe to call once at startup; errors are swallowed. */
export async function initChampionNames(): Promise<void> {
  try {
    const versions = (await (await fetch(DDRAGON_VERSIONS)).json()) as string[];
    const latest = versions[0];
    if (!latest) return;
    const file = (await (
      await fetch(championsUrl(latest))
    ).json()) as DDragonChampionFile;
    for (const entry of Object.values(file.data)) {
      names.set(Number(entry.key), entry.name);
    }
  } catch (err) {
    console.warn("[championNames] failed to load Data Dragon", err);
  }
}

export function championName(championId: number): string {
  return names.get(championId) ?? `Champion #${championId}`;
}
