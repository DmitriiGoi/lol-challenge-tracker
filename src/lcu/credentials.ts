import type { LcuCredentials } from "./types";

/** Overwolf launcher id for the League of Legends client. */
const LEAGUE_LAUNCHER_ID = 10902;

const PORT_RE = /--app-port=(?:"?)(\d+)/;
const TOKEN_RE = /--remoting-auth-token=(?:"?)([\w-]+)/;

/**
 * Read LCU REST credentials (port + auth token) from the running League client
 * by parsing its command line, which Overwolf exposes via the launchers API.
 *
 * Returns null when the client is not running or the args are not yet available.
 */
export function getLcuCredentials(): Promise<LcuCredentials | null> {
  return new Promise((resolve) => {
    if (typeof overwolf === "undefined" || !overwolf.games?.launchers) {
      resolve(null);
      return;
    }

    overwolf.games.launchers.getRunningLaunchersInfo((info) => {
      const launcher = info?.launchers?.find(
        (l) => l.id === LEAGUE_LAUNCHER_ID
      );
      const commandLine = launcher?.commandLine ?? "";
      const port = PORT_RE.exec(commandLine)?.[1];
      const token = TOKEN_RE.exec(commandLine)?.[1];

      if (port && token) {
        resolve({ port: Number(port), authToken: token });
      } else {
        resolve(null);
      }
    });
  });
}

/** HTTP Basic auth header value for LCU calls (user is always "riot"). */
export function lcuAuthHeader(creds: LcuCredentials): string {
  return "Basic " + btoa(`riot:${creds.authToken}`);
}
