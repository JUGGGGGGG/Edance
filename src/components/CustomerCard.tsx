import { useEffect, useRef, useState } from 'react'
import { useGame, priceFor } from '../game/store'
import { CUSTOMER_DEFS, lineFor } from '../data/customers'
import type { CustomerStatus } from '../game/types'
import { money } from './format'

const STATUS_META: Record<
  CustomerStatus,
  { label: string; badge: string; bar: string }
> = {
  idle: { label: 'NOT BUYING', badge: 'bg-slate-700 text-slate-300', bar: 'bg-slate-600' },
  interested: {
    label: 'INTERESTED',
    badge: 'bg-emerald-800 text-emerald-200',
    bar: 'bg-emerald-500',
  },
  desperate: {
    label: 'DESPERATE',
    badge: 'bg-red-800 text-red-100',
    bar: 'bg-red-500',
  },
  gone: { label: 'WALKED OFF', badge: 'bg-slate-800 text-slate-500', bar: 'bg-slate-700' },
}

export function CustomerCard({ id }: { id: string }) {
  const cust = useGame((s) => s.customers.find((c) => c.id === id)!)
  const gravel = useGame((s) => s.inventory.gravel)
  const sellTo = useGame((s) => s.sellTo)
  const def = CUSTOMER_DEFS.find((d) => d.id === id)!

  const [flash, setFlash] = useState<{ text: string; good: boolean } | null>(null)
  const flashTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(flashTimer.current), [])

  const canBuy = cust.status === 'interested' || cust.status === 'desperate'
  const hasStock = gravel > 0
  const previewPrice = canBuy ? priceFor(def.budget, cust.craving) : 0

  const showFlash = (text: string, good: boolean) => {
    setFlash({ text, good })
    window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setFlash(null), 900)
  }

  const onSell = () => {
    const res = sellTo(id)
    if (res.ok && res.price != null) {
      showFlash(`+${money(res.price)}`, true)
    } else if (res.reason === 'no-stock') {
      showFlash('No stock!', false)
    } else if (res.reason === 'not-buying') {
      showFlash('Not buying.', false)
    }
  }

  const meta = STATUS_META[cust.status]
  const isGone = cust.status === 'gone'

  const cardGlow =
    cust.status === 'desperate'
      ? 'animate-desperate border-red-700/70'
      : cust.status === 'interested'
        ? 'animate-interested border-emerald-700/60'
        : 'border-slate-800'

  return (
    <div
      className={`relative overflow-hidden rounded-lg border bg-slate-900/70 p-3 transition-opacity ${cardGlow} ${
        isGone ? 'opacity-50' : ''
      }`}
    >
      {/* sale / error flash */}
      {flash && (
        <span
          className={`animate-float-up pointer-events-none absolute left-1/2 top-6 z-10 font-mono text-lg font-bold ${
            flash.good ? 'text-emerald-300' : 'text-red-400'
          }`}
        >
          {flash.text}
        </span>
      )}

      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-slate-800 text-2xl">
          {def.avatar}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-bold text-stone-200">{def.name}</h3>
            <span
              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${meta.badge}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-500">{def.bio}</p>
          <p className="mt-1 line-clamp-2 text-[11px] italic text-slate-400">
            “{lineFor(id, cust.status)}”
          </p>
        </div>
      </div>

      {/* craving / patience meters */}
      <div className="mt-3 space-y-1.5">
        <Meter
          label={isGone ? 'AWAY' : 'CRAVING'}
          value={isGone ? (1 - cust.cooldown / def.cooldown) * 100 : cust.craving}
          barClass={isGone ? 'bg-slate-700' : meta.bar}
          rightText={isGone ? `back in ${Math.ceil(cust.cooldown)}s` : undefined}
        />
        {cust.status === 'desperate' && (
          <Meter label="PATIENCE" value={cust.patience} barClass="bg-amber-500" />
        )}
      </div>

      {/* deal button */}
      <button
        onClick={onSell}
        disabled={!canBuy || !hasStock}
        className={`mt-3 w-full rounded-md py-2 text-sm font-bold transition active:scale-[0.98] ${
          canBuy && hasStock
            ? cust.status === 'desperate'
              ? 'bg-red-600 text-white hover:bg-red-500'
              : 'bg-emerald-600 text-white hover:bg-emerald-500'
            : 'cursor-not-allowed bg-slate-800 text-slate-600'
        }`}
      >
        {isGone
          ? 'Gone for now'
          : !canBuy
            ? 'Not in the market'
            : !hasStock
              ? 'Out of gravel'
              : `Deal gravel — ${money(previewPrice)}`}
      </button>
    </div>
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
