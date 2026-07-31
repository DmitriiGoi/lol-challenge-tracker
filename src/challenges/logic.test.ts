import { describe, expect, it } from "vitest";
import type { ChallengeConfig, LocalPlayerChallenge } from "../lcu/types";
import { championStatus, resolveTrackedChallenges } from "./logic";

const catalog: ChallengeConfig[] = [
  { id: 1, name: "Same Penta, Different Champ", description: "Pentakills with different champions", category: "EXPERTISE" },
  { id: 2, name: "ARAM Authority", description: "Earn an S- or higher in ARAM on different champions", category: "COLLECTION" },
  { id: 3, name: "Unrelated Penta Total", description: "Get pentakills", category: "EXPERTISE" },
];

const progress: LocalPlayerChallenge[] = [
  { challengeId: 1, currentValue: 2, currentLevel: "SILVER", completedIds: [103, 84] }, // Ahri, Akali
  { challengeId: 2, currentValue: 1, currentLevel: "BRONZE", completedIds: [103] },
  { challengeId: 3, currentValue: 50, currentLevel: "GOLD", completedIds: [] },
];

describe("resolveTrackedChallenges", () => {
  it("resolves collection challenges and prefers the entry with the richer completed set", () => {
    const resolved = resolveTrackedChallenges(catalog, progress);
    const penta = resolved.find((r) => r.tracked.key === "pentakill-different-champ");
    expect(penta).toBeDefined();
    // id 1 has 2 completed ids, id 3 has 0 -> id 1 wins.
    expect(penta!.challengeId).toBe(1);
    expect(penta!.completedIds.has(103)).toBe(true);
  });

  it("matches the ARAM collection challenge", () => {
    const resolved = resolveTrackedChallenges(catalog, progress);
    expect(resolved.some((r) => r.tracked.key === "aram-s-minus")).toBe(true);
  });
});

describe("championStatus", () => {
  it("splits done vs. would-progress for a champion", () => {
    const resolved = resolveTrackedChallenges(catalog, progress);
    // Champion 84 (Akali): done on penta (in completedIds), NOT done on ARAM.
    const { progresses, done } = championStatus(84, resolved);
    expect(done.some((d) => d.key === "pentakill-different-champ")).toBe(true);
    expect(progresses.some((p) => p.key === "aram-s-minus")).toBe(true);
  });

  it("treats champions with no completion as would-progress", () => {
    const resolved = resolveTrackedChallenges(catalog, progress);
    // Champion 1 (Annie) is in no completed set.
    const { progresses, done } = championStatus(1, resolved);
    expect(done).toHaveLength(0);
    expect(progresses.length).toBeGreaterThan(0);
  });
});
