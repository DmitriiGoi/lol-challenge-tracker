import { useChallengeTracker } from "./useChallengeTracker";
import { championName } from "./championNames";

export function App() {
  const { phase, championId, progresses, done, error } = useChallengeTracker();

  return (
    <div className="panel">
      <header className="panel__header">
        <span className="panel__title">Challenge Tracker</span>
        <StatusDot phase={phase} />
      </header>

      {phase === "no-client" && (
        <p className="panel__hint">League client not found…</p>
      )}
      {phase === "connecting" && (
        <p className="panel__hint">Connecting to the client…</p>
      )}
      {phase === "idle" && (
        <p className="panel__hint">Waiting for champion select…</p>
      )}

      {phase === "champ-select" && championId === 0 && (
        <p className="panel__hint">Hover a champion to see progress.</p>
      )}

      {phase === "champ-select" && championId !== 0 && (
        <div className="champ">
          <div className="champ__name">{championName(championId)}</div>

          {progresses.length > 0 ? (
            <ul className="chips chips--progress">
              {progresses.map((c) => (
                <li key={c.key} className="chip chip--progress" title={c.label}>
                  + {c.label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="panel__hint">This champion won't complete anything new.</p>
          )}

          {done.length > 0 && (
            <ul className="chips chips--done">
              {done.map((c) => (
                <li key={c.key} className="chip chip--done" title={c.label}>
                  ✓ {c.label}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && <p className="panel__error">{error}</p>}
    </div>
  );
}

function StatusDot({ phase }: { phase: string }) {
  const live = phase === "champ-select" || phase === "idle";
  return (
    <span
      className={`dot ${live ? "dot--live" : "dot--off"}`}
      aria-label={live ? "connected" : "disconnected"}
    />
  );
}
