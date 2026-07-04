import { useGame } from '../game/store'
import { SUS_NERVOUS, SUS_PANIC } from '../game/constants'
import type { ChatTier } from '../game/types'

const TIER_META: Record<ChatTier, { user: string; text: string }> = {
  calm: { user: 'text-emerald-500', text: 'text-slate-400' },
  nervous: { user: 'text-amber-500', text: 'text-amber-200/80' },
  panicking: { user: 'text-red-500', text: 'text-red-300' },
}

/** The live community chat. Mood tracks suspicion — from copium to sirens. */
export function HolderChat() {
  const chat = useGame((s) => s.chat)
  const suspicion = useGame((s) => s.run.suspicion)
  const holders = useGame((s) => s.run.holders)

  const mood =
    suspicion >= SUS_PANIC
      ? { label: 'FULL PANIC', cls: 'bg-red-900/60 text-red-300' }
      : suspicion >= SUS_NERVOUS
        ? { label: 'ASKING QUESTIONS', cls: 'bg-amber-900/60 text-amber-300' }
        : { label: 'COMFY', cls: 'bg-emerald-900/60 text-emerald-300' }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {Math.round(holders).toLocaleString('en-US')} holders can't be wrong.
        </p>
        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${mood.cls}`}>
          {mood.label}
        </span>
      </div>

      <div className="thin-scroll -mr-2 flex-1 space-y-1.5 overflow-y-auto pr-2">
        {chat.length === 0 && (
          <p className="text-[11px] italic text-slate-600">
            The community is assembling. Give them something to believe in.
          </p>
        )}
        {[...chat].reverse().map((m) => {
          const meta = TIER_META[m.tier]
          return (
            <p key={m.id} className="animate-chat-in text-[12px] leading-snug">
              <span className={`font-mono font-bold ${meta.user}`}>{m.user}:</span>{' '}
              <span className={meta.text}>{m.text}</span>
            </p>
          )
        })}
      </div>
    </div>
  )
}
