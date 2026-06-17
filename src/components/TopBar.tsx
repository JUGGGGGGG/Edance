import { useEffect, useRef, useState } from 'react'
import { useGame, rankProgress } from '../game/store'
import { money } from './format'

export function TopBar() {
  const moneyVal = useGame((s) => s.money)
  const gravel = useGame((s) => s.inventory.gravel)
  const totalRevenue = useGame((s) => s.totalRevenue)
  const hardReset = useGame((s) => s.hardReset)

  const { current, next, progress } = rankProgress(totalRevenue)

  // Pop the money counter whenever it climbs.
  const [pop, setPop] = useState(false)
  const prev = useRef(moneyVal)
  useEffect(() => {
    if (moneyVal > prev.current) {
      setPop(true)
      const t = setTimeout(() => setPop(false), 220)
      prev.current = moneyVal
      return () => clearTimeout(t)
    }
    prev.current = moneyVal
  }, [moneyVal])

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5 backdrop-blur">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🪨</span>
        <div className="leading-none">
          <h1 className="text-lg font-black tracking-[0.3em] text-stone-200">PEBBLE</h1>
          <p className="text-[10px] uppercase tracking-widest text-slate-500">
            est. riverbank
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-widest text-slate-500">Cash</span>
        <span
          className={`font-mono text-xl font-bold text-amber-400 ${pop ? 'animate-pop' : ''}`}
        >
          {money(moneyVal)}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-widest text-slate-500">Stock</span>
        <span className="font-mono text-xl font-bold text-slate-200">{gravel}</span>
        <span className="text-xs text-slate-500">gravel</span>
      </div>

      {/* Rank + goal — keeps the loop legible. */}
      <div className="ml-auto min-w-[220px] flex-1 sm:max-w-xs">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-stone-300">{current.name}</span>
          {next ? (
            <span className="font-mono text-[11px] text-slate-500">
              {money(totalRevenue)} / {money(next.goal)}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-emerald-400">MAX RANK</span>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-stone-400 to-amber-400 transition-all duration-300"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      <button
        onClick={() => {
          if (confirm('Burn it all down and start over? This wipes your save.')) {
            hardReset()
          }
        }}
        className="rounded border border-slate-700 px-2 py-1 text-[10px] uppercase tracking-wider text-slate-500 transition hover:border-red-700 hover:text-red-400"
        title="Wipe save and start fresh"
      >
        Reset
      </button>
    </header>
  )
}
