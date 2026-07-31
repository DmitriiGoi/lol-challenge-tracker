/**
 * The collection challenges we surface during champ select. These are the
 * "do X on N different champions" challenges — the ones where picking a champion
 * you have not yet completed makes progress.
 *
 * We deliberately do NOT hardcode Riot's numeric challenge ids (they are not
 * officially documented and can shift). Instead each tracked challenge carries
 * `nameMatchers` — lowercase substrings matched against the challenge catalog
 * (`/lol-challenges/v1/challenges/config`) at runtime to resolve the real id.
 * Refine the matchers once verified against a live client.
 */
export interface TrackedChallenge {
  /** Stable internal key (used in UI + tests). */
  key: string;
  /** Short label shown on the overlay. */
  label: string;
  /** Lowercase substrings; a catalog entry matches if its name/description contains any. */
  nameMatchers: string[];
}

export const TRACKED_CHALLENGES: TrackedChallenge[] = [
  {
    key: "aram-s-minus",
    label: "ARAM S-",
    nameMatchers: ["aram", "howling abyss"],
  },
  {
    key: "pentakill-different-champ",
    label: "Pentakills",
    nameMatchers: ["penta"],
  },
  {
    key: "flawless-win",
    label: "Flawless win",
    nameMatchers: ["flawless", "without dying", "deathless"],
  },
  {
    key: "s-plus-sr",
    label: "S+ on SR",
    nameMatchers: ["s+", "grade", "perfectionist"],
  },
  {
    key: "wins-different-champ",
    label: "Wins",
    nameMatchers: ["win with", "victories", "all random all champions", "invincible"],
  },
  {
    key: "mastery-10",
    label: "Mastery 10",
    nameMatchers: ["mastery", "level 10", "mastery 10"],
  },
];
