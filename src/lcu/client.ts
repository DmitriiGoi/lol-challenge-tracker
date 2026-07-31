import { getLcuCredentials, lcuAuthHeader } from "./credentials";
import type {
  ChallengeConfig,
  ChampSelectSession,
  LcuCredentials,
  LocalPlayerChallenge,
} from "./types";

/**
 * Thin client for the loopback LCU REST server.
 *
 * The LCU serves HTTPS with a self-signed certificate on 127.0.0.1. Inside an
 * Overwolf (Chromium) window such requests normally fail cert validation; the
 * app manifest must whitelist `https://127.0.0.1:*` under `permissions`/
 * `external_urls` and Overwolf then tolerates the self-signed cert. See README.
 */
export class LcuClient {
  private creds: LcuCredentials | null = null;

  /** Refresh cached credentials from the running client. Returns connectivity. */
  async connect(): Promise<boolean> {
    this.creds = await getLcuCredentials();
    return this.creds !== null;
  }

  get connected(): boolean {
    return this.creds !== null;
  }

  private async get<T>(path: string): Promise<T> {
    if (!this.creds) {
      throw new Error("LCU not connected");
    }
    const res = await fetch(`https://127.0.0.1:${this.creds.port}${path}`, {
      headers: {
        Authorization: lcuAuthHeader(this.creds),
        Accept: "application/json",
      },
    });
    if (res.status === 401) {
      // Token rotated (client restarted) — force a reconnect next call.
      this.creds = null;
      throw new Error("LCU auth rejected (401) — reconnect needed");
    }
    if (!res.ok) {
      throw new Error(`LCU ${path} -> ${res.status}`);
    }
    return (await res.json()) as T;
  }

  /** Current champ-select session, or null when not in champ select (404). */
  async getChampSelectSession(): Promise<ChampSelectSession | null> {
    try {
      return await this.get<ChampSelectSession>(
        "/lol-champ-select/v1/session"
      );
    } catch (err) {
      if (String(err).includes("-> 404")) return null;
      throw err;
    }
  }

  /** Challenge catalog (id -> metadata). Used to resolve tracked challenges. */
  async getChallengeConfig(): Promise<ChallengeConfig[]> {
    return this.get<ChallengeConfig[]>("/lol-challenges/v1/challenges/config");
  }

  /**
   * Local player's per-challenge progress, including the completed-champion set
   * for collection challenges.
   *
   * The LCU returns an object keyed by challenge id; we normalize to an array.
   */
  async getLocalPlayerChallenges(): Promise<LocalPlayerChallenge[]> {
    const raw = await this.get<Record<string, LocalPlayerChallenge>>(
      "/lol-challenges/v1/challenges/local-player"
    );
    return Object.values(raw);
  }
}
