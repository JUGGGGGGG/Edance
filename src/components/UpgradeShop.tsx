import { useGame, upgradeCost } from '../game/store'
import { UPGRADES } from '../data/content'
import { money } from './format'

/**
 * The scam toolkit. Every purchase boosts growth AND suspicion — and reveals
 * what that same move signals in a real project. The shop is the syllabus.
 */
export function UpgradeShop() {
  const treasury = useGame((s) => s.treasury)
  const owned = useGame((s) => s.upgradesOwned)
  const buyUpgrade = useGame((s) => s.buyUpgrade)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p className="mb-2 text-xs text-slate-500">
        Growth hacks, technically legal-ish. Each one pumps harder and draws more heat.
      </p>

      <div className="thin-scroll -mr-2 flex-1 space-y-2 overflow-y-auto pr-2">
        {UPGRADES.map((u, i) => {
          const isOwned = owned.includes(i)
          const cost = upgradeCost(i)
          const affordable = treasury >= cost

          return (
            <div
              key={u.name}
              className={`rounded-lg border p-2.5 ${
                isOwned ? 'border-amber-900/50 bg-amber-950/20' : 'border-slate-800 bg-slate-900/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-bold text-stone-200">{u.name}</h3>
                {isOwned ? (
                  <span className="shrink-0 rounded bg-amber-800/70 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-200">
                    DEPLOYED
                  </span>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] text-slate-400">
                    {money(cost)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{u.flavor}</p>

              {isOwned ? (
                <p className="mt-1.5 rounded bg-red-950/40 px-2 py-1.5 text-[11px] leading-snug text-red-300/90">
                  🚩 <strong className="text-red-200">IRL red flag:</strong> {u.red_flag}
                </p>
              ) : (
                <button
                  onClick={() => buyUpgrade(i)}
                  disabled={!affordable}
                  className={`mt-1.5 w-full rounded py-1.5 text-[11px] font-bold tracking-wide transition active:scale-[0.98] ${
                    affordable
                      ? 'bg-emerald-700 text-white hover:bg-emerald-600'
                      : 'cursor-not-allowed bg-slate-800 text-slate-600'
                  }`}
                >
                  {affordable ? 'Deploy (+growth, +suspicion)' : 'Rug more coins first'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
