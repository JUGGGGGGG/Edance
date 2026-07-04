import { useGame } from '../game/store'
import { CODEX } from '../data/content'

/**
 * The educational payload. Every rug (or exposure) unlocks one plain-language
 * explainer of a real scam signal — no jokes in here, just the lesson.
 */
export function Codex() {
  const unlocked = useGame((s) => s.codexUnlocked)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="mb-2 text-xs text-slate-500">
        Real red flags from real scams. This part isn't a joke — it's why the game exists.
      </p>

      <div className="thin-scroll -mr-2 flex-1 space-y-2 overflow-y-auto pr-2">
        {CODEX.map((entry, i) => {
          const isUnlocked = i < unlocked
          return (
            <div
              key={entry.title}
              className={`rounded-lg border p-2.5 ${
                isUnlocked
                  ? 'border-sky-900/50 bg-sky-950/20'
                  : 'border-slate-800 bg-slate-900/40'
              }`}
            >
              {isUnlocked ? (
                <>
                  <h3 className="text-[13px] font-bold text-sky-200">
                    {i + 1}. {entry.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-snug text-slate-300">
                    {entry.explainer}
                  </p>
                </>
              ) : (
                <p className="text-[12px] text-slate-600">
                  <span className="font-bold">{i + 1}. ???</span> — end another coin to
                  unlock.
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
