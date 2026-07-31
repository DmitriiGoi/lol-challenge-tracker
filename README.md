# LoL Challenge Tracker

An Overwolf overlay that, during **champion select**, shows which **collection
challenges** the champion you hover or lock in would progress (pentakills on
different champions, S- in ARAM, flawless wins, S+ on Summoner's Rift, wins on
different champions, mastery level 10, and so on).

It works entirely locally through the **LCU** (League Client Update) API — no
public Riot API calls and no rate limits.

## How it works

```
manifest.json          Overwolf manifest (background + overlay windows, game id 5426)
src/lcu/                LCU client: credentials from the client command line + REST
src/challenges/         tracked-challenge config + pure matching logic
  tracked.ts            which collection challenges we track (matched by name)
  logic.ts              resolveTrackedChallenges / championStatus (unit tested)
  champSelect.ts        which champion the local player currently has
src/background/         controller window: opens the overlay
src/overlay/            React overlay + LCU polling (useChallengeTracker)
```

Data flow:

1. `getLcuCredentials()` parses `--app-port` and `--remoting-auth-token` from the
   League client command line (via the Overwolf `games.launchers` API).
2. `LcuClient` calls `/lol-champ-select/v1/session` (who is picking/hovering
   what) and `/lol-challenges/v1/challenges/local-player` (progress plus the set
   of already-completed champions for each challenge).
3. `resolveTrackedChallenges()` matches our tracked challenges against the
   catalog at `/lol-challenges/v1/challenges/config` by name and reads
   `completedIds`.
4. `championStatus()` splits the tracked challenges for the current champion into
   "would progress" and "already completed".

## Development

```bash
npm install
npm run typecheck   # type checking
npm test            # unit tests for the matching logic (vitest)
npm run build       # build to dist/ (background.html + index.html)
```

`npm run dev` serves the app in a plain browser, but `overwolf` is unavailable
there, so the overlay will show the "client not found" state. The real logic can
only be verified inside Overwolf.

## Running inside Overwolf (local)

1. `npm run build` — produces `dist/`.
2. Overwolf → **Settings → About → Development options → Load unpacked extension**
   → select this project folder (the one with `manifest.json`).
3. Start the League client and enter a lobby → champion select.

> ⚠️ Needs to be verified on a live client:
>
> - **`completedIds` field name.** The exact name of the completed-champions
>   array in `/lol-challenges/v1/challenges/local-player` should be confirmed
>   against a live client with Rift Explorer (see `src/lcu/types.ts`). If it
>   differs, adjust the type and `client.ts`.
> - **`nameMatchers` in `tracked.ts`** — the substrings are best guesses; check
>   them against the real challenge names from the catalog and refine.
> - **Self-signed LCU cert.** The LCU serves HTTPS with a self-signed certificate
>   on `127.0.0.1`. Recent Overwolf versions tolerate this; if `fetch` fails on
>   the cert, switch to the `overwolf.web.` API or handle it in the manifest.

## Roadmap (not in the MVP)

- Planner: per-challenge grid of "champions still needed".
- Gate the overlay on League client start/stop events to save resources.
- Position the panel over the champion-select area.
