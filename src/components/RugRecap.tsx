import { useGame } from '../game/store'
import { CODEX, COINS, UPGRADES } from '../data/content'
import { compactMoney, count, money } from './format'

/**
 * End-of-run modal: the payout, the wreckage, and the lesson. Shown after a
 * rug pull or an exposure until the player launches the next coin.
 */
export function RugRecap() {
  const recap = useGame((s) => s.lastRecap)
  const nextCoin = useGame((s) => s.nextCoin)

  if (!recap) return null

  const coin = COINS[recap.coinIndex]
  const rugged = recap.kind === 'rugged'
  const codexEntry = recap.codexIndex != null ? CODEX[recap.codexIndex] : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="thin-scroll max-h-full w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="text-center">
          <div className="text-4xl">{rugged ? '💸' : '🚨'}</div>
          <h2
            className={`mt-1 text-2xl font-black tracking-wide ${
              rugged ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {rugged ? 'RUG PULLED' : 'YOU GOT EXPOSED'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {rugged
              ? `You drained the ${coin.ticker} pool and vanished into the night.`
              : `Suspicion hit 100 — the on-chain sleuths posted the thread and ${coin.ticker} died before you cashed out.`}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="Extracted" value={money(recap.payout)} accent="text-amber-400" />
          <Stat label="Peak market cap" value={compactMoney(recap.peakMarketCap)} accent="text-emerald-400" />
          <Stat label="Bags held" value={count(recap.holders)} accent="text-red-400" />
        </div>

        {/* the lesson: red flags deployed this run */}
        <div className="mt-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Red flags you deployed
          </h3>
          {recap.redFlags.length === 0 ? (
            <p className="mt-1 text-[12px] italic text-slate-500">
              None this run — a clean-ish pump. Out in the real world, the red flags are
              still everywhere. Buy upgrades to study them up close.
            </p>
          ) : (
            <ul className="mt-1 space-y-1.5">
              {recap.redFlags.map((i) => (
                <li
                  key={i}
                  className="rounded bg-red-950/40 px-2 py-1.5 text-[11px] leading-snug text-red-300/90"
                >
                  🚩 <strong className="text-red-200">{UPGRADES[i].name}:</strong>{' '}
                  {UPGRADES[i].red_flag}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* the codex unlock */}
        {codexEntry && (
          <div className="mt-4 rounded-lg border border-sky-800/60 bg-sky-950/30 p-3">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
              📖 Scam codex unlocked
            </h3>
            <p className="mt-1 text-[13px] font-bold text-sky-200">{codexEntry.title}</p>
            <p className="mt-1 text-[12px] leading-snug text-slate-300">
              {codexEntry.explainer}
            </p>
          </div>
        )}

        <button
          onClick={nextCoin}
          className="mt-5 w-full rounded-md bg-emerald-600 py-2.5 text-sm font-black tracking-wider text-white transition hover:bg-emerald-500 active:scale-[0.98]"
        >
          🚀 LAUNCH NEXT COIN
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-lg bg-slate-800/60 px-2 py-2">
      <div className={`font-mono text-base font-bold ${accent}`}>{value}</div>
      <div className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  )
}
