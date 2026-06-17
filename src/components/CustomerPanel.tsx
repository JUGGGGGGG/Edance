import { useShallow } from 'zustand/react/shallow'
import { useGame } from '../game/store'
import { CustomerCard } from './CustomerCard'

/**
 * Lists the clientele. Selects only the stable id list (shallow-compared) so
 * the panel itself doesn't re-render every tick — each card subscribes to its
 * own runtime and animates independently.
 */
export function CustomerPanel() {
  const ids = useGame(useShallow((s) => s.customers.map((c) => c.id)))
  const walkedOff = useGame((s) => s.walkedOff)

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-stone-300">
            The Clientele
          </h2>
          <p className="text-xs text-slate-500">Deal when they crave. Don't let them walk.</p>
        </div>
        {walkedOff > 0 && (
          <span className="text-right text-[10px] uppercase tracking-wider text-red-500/80">
            {walkedOff} walked off
          </span>
        )}
      </div>

      <div className="thin-scroll -mr-2 flex-1 space-y-3 overflow-y-auto pr-2">
        {ids.map((id) => (
          <CustomerCard key={id} id={id} />
        ))}
      </div>
    </section>
  )
}
