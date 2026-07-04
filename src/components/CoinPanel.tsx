import { useCallback, useRef, useState } from 'react'
import { useGame } from '../game/store'
import { LIQUIDITY_SHARE, SUS_NERVOUS, SUS_PANIC } from '../game/constants'
import { COINS } from '../data/content'
import { compactMoney, count } from './format'

interface Floater {
  id: number
  x: number
  y: number
  text: string
  viral: boolean
}

let floaterSeq = 0

/** Rotating cast of very organic, not-at-all-paid accounts. */
const HANDLES = [
  'ProbablyNotABot',
  'DefNotTheDev',
  'OrganicFan_4021',
  'TotallyIndependentReviewer',
  'JustDiscoveredThisCoin',
  'NotPaidToSayThis',
]

const STATUS_META = {
  live: { label: 'LIVE', badge: 'bg-emerald-800 text-emerald-200' },
  rugged: { label: 'RUGGED', badge: 'bg-red-800 text-red-100' },
  exposed: { label: 'EXPOSED', badge: 'bg-amber-800 text-amber-100' },
} as const

/**
 * The coin you're pumping. Clicking SHILL is the "make clicking fun first"
 * surface — every click pops the megaphone, scatters a floating "+hype", and
 * occasionally goes viral.
 */
export function CoinPanel() {
  const run = useGame((s) => s.run)
  const feed = useGame((s) => s.feed)
  const shill = useGame((s) => s.shill)
  const rugPull = useGame((s) => s.rugPull)

  const [floaters, setFloaters] = useState<Floater[]>([])
  const [punch, setPunch] = useState(0)
  const btnRef = useRef<HTMLButtonElement>(null)

  const coin = COINS[run.coinIndex]
  const live = run.status === 'live'
  const meta = STATUS_META[run.status]
  const payout = run.marketCap * LIQUIDITY_SHARE

  const onShill = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      const { gain, viral } = shill()
      if (gain === 0) return

      // Position the floater near the click (or center for keyboard).
      const rect = btnRef.current?.getBoundingClientRect()
      let x = 50
      let y = 40
      if (rect && 'clientX' in e) {
        x = ((e.clientX - rect.left) / rect.width) * 100
        y = ((e.clientY - rect.top) / rect.height) * 100
      }

      const id = floaterSeq++
      setFloaters((f) => [
        ...f,
        { id, x, y, text: viral ? `WENT VIRAL! +${gain}` : `+${gain} hype`, viral },
      ])
      setTimeout(() => {
        setFloaters((f) => f.filter((fl) => fl.id !== id))
      }, 1000)

      setPunch((p) => p + 1)
    },
    [shill],
  )

  const susTier =
    run.suspicion >= SUS_PANIC
      ? { label: 'FULL PANIC', bar: 'bg-red-500' }
      : run.suspicion >= SUS_NERVOUS
        ? { label: 'ASKING QUESTIONS', bar: 'bg-amber-500' }
        : { label: 'COMFY', bar: 'bg-emerald-500' }

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-4">
      {/* coin identity */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-lg font-black text-stone-100">{coin.name}</h2>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${meta.badge}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="font-mono text-sm font-bold text-amber-400">{coin.ticker}</p>
          <p className="mt-0.5 text-xs italic text-slate-500">“{coin.tagline}”</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-2xl font-bold text-emerald-400">
            {compactMoney(run.marketCap)}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-slate-600">
            market cap
          </div>
          <div className="mt-1 font-mono text-sm text-slate-300">{count(run.holders)}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-600">
            bagholders
          </div>
        </div>
      </div>

      {/* meters */}
      <div className="mb-3 space-y-1.5">
        <Meter label="HYPE" value={run.hype} barClass="bg-amber-400" />
        <Meter
          label="SUSPICION"
          value={run.suspicion}
          barClass={susTier.bar}
          rightText={`${Math.round(run.suspicion)}% · ${susTier.label}`}
        />
      </div>

      {/* the shill zone */}
      <div className="relative flex min-h-[180px] flex-1 items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_120%,#1e293b,#0f172a_60%)]">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-emerald-950/30 to-transparent" />

        <button
          ref={btnRef}
          onClick={onShill}
          disabled={!live}
          className={`no-select group relative flex h-40 w-40 select-none items-center justify-center rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.6)] ring-4 transition-transform active:scale-95 ${
            live
              ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 ring-amber-800/60'
              : 'cursor-not-allowed bg-gradient-to-br from-slate-600 to-slate-800 ring-slate-800/60 opacity-60'
          }`}
          aria-label="Shill the coin"
        >
          <span key={punch} className="animate-pop text-6xl drop-shadow-lg">
            📣
          </span>
          <span className="pointer-events-none absolute -bottom-px left-1/2 -translate-x-1/2 translate-y-full pt-3 text-xs font-semibold uppercase tracking-widest text-slate-500 group-hover:text-amber-300">
            {live ? 'Shill' : 'It’s over'}
          </span>

          {/* floating hype gains */}
          {floaters.map((fl) => (
            <span
              key={fl.id}
              className={`animate-float-up pointer-events-none absolute font-mono font-bold ${
                fl.viral ? 'text-base text-amber-200' : 'text-lg text-stone-100'
              }`}
              style={{ left: `${fl.x}%`, top: `${fl.y}%` }}
            >
              {fl.text}
            </span>
          ))}
        </button>
      </div>

      {/* the eponymous button */}
      <button
        onClick={rugPull}
        disabled={!live}
        className={`mt-3 w-full rounded-md py-2.5 text-sm font-black tracking-wider transition active:scale-[0.98] ${
          live
            ? 'bg-red-600 text-white hover:bg-red-500'
            : 'cursor-not-allowed bg-slate-800 text-slate-600'
        }`}
      >
        {live ? `💸 RUG PULL — extract ${compactMoney(payout)}` : 'LIQUIDITY: GONE'}
      </button>

      {/* the feed */}
      <div className="mt-3 min-h-[92px]">
        <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-600">
          The feed · every shill posts
        </div>
        <div className="space-y-1">
          {feed.length === 0 && (
            <p className="text-[11px] italic text-slate-600">
              Dead quiet. Smash that shill button.
            </p>
          )}
          {[...feed].reverse().slice(0, 3).map((item) => (
            <p key={item.id} className="animate-chat-in truncate text-[11px] text-slate-400">
              <span className="font-mono text-sky-500">@{HANDLES[item.id % HANDLES.length]}</span>{' '}
              {item.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

function Meter({
  label,
  value,
  barClass,
  rightText,
}: {
  label: string
  value: number
  barClass: string
  rightText?: string
}) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-[9px] uppercase tracking-wider text-slate-500">
        <span>{label}</span>
        <span className="font-mono">{rightText ?? `${Math.round(value)}%`}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-100 ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  )
}
