import { useCallback, useRef, useState } from 'react'
import { useGame } from '../game/store'

interface Floater {
  id: number
  x: number
  y: number
  text: string
  lucky: boolean
}

let floaterSeq = 0

/**
 * The free starting source. Click to harvest gravel. This is the "make clicking
 * fun first" surface — every click pops the rock, scatters a floating "+N", and
 * occasionally hits a lucky seam.
 */
export function Riverbank() {
  const pickRock = useGame((s) => s.pickRock)
  const totalPicked = useGame((s) => s.totalPicked)
  const [floaters, setFloaters] = useState<Floater[]>([])
  const [punch, setPunch] = useState(0)
  const rockRef = useRef<HTMLButtonElement>(null)

  const harvest = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      const { gain, lucky } = pickRock()

      // Position the floater near the click (or center for keyboard).
      const rect = rockRef.current?.getBoundingClientRect()
      let x = 50
      let y = 45
      if (rect && 'clientX' in e) {
        x = ((e.clientX - rect.left) / rect.width) * 100
        y = ((e.clientY - rect.top) / rect.height) * 100
      }

      const id = floaterSeq++
      setFloaters((f) => [
        ...f,
        { id, x, y, text: lucky ? `LUCKY SEAM! +${gain}` : `+${gain}`, lucky },
      ])
      setTimeout(() => {
        setFloaters((f) => f.filter((fl) => fl.id !== id))
      }, 1000)

      // Re-trigger the pop animation by bumping a key.
      setPunch((p) => p + 1)
    },
    [pickRock],
  )

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-stone-300">
            The Riverbank
          </h2>
          <p className="text-xs text-slate-500">Source: free, unlimited, untraceable.</p>
        </div>
        <div className="text-right">
          <div className="font-mono text-sm text-slate-400">{totalPicked}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-600">
            lifetime harvested
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_120%,#1e293b,#0f172a_60%)]">
        {/* faux water line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-sky-950/40 to-transparent" />

        <button
          ref={rockRef}
          onClick={harvest}
          className="no-select group relative flex h-44 w-44 select-none items-center justify-center rounded-full bg-gradient-to-br from-stone-400 via-stone-500 to-stone-700 shadow-[0_10px_40px_rgba(0,0,0,0.6)] ring-4 ring-stone-800/60 transition-transform active:scale-95"
          aria-label="Harvest gravel from the riverbank"
        >
          <span key={punch} className="animate-pop text-7xl drop-shadow-lg">
            🪨
          </span>
          <span className="pointer-events-none absolute -bottom-px left-1/2 -translate-x-1/2 translate-y-full pt-3 text-xs font-semibold uppercase tracking-widest text-slate-500 group-hover:text-stone-300">
            Pick gravel
          </span>

          {/* floating gains */}
          {floaters.map((fl) => (
            <span
              key={fl.id}
              className={`animate-float-up pointer-events-none absolute font-mono font-bold ${
                fl.lucky ? 'text-base text-amber-300' : 'text-lg text-stone-100'
              }`}
              style={{ left: `${fl.x}%`, top: `${fl.y}%` }}
            >
              {fl.text}
            </span>
          ))}
        </button>
      </div>

      <p className="mt-3 text-center text-[11px] italic text-slate-600">
        "Possession of unprocessed aggregate is a Class C offense." — F.E.B. pamphlet
      </p>
    </section>
  )
}
