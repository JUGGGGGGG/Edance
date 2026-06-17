import { useState } from 'react'

const SEEN_KEY = 'pebble.tutorial.seen.v1'

/** A single deadpan line of onboarding. Dismissed forever once acknowledged. */
export function Tutorial() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY) === '1'
    } catch {
      return false
    }
  })

  if (dismissed) return null

  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      // ignore
    }
    setDismissed(true)
  }

  return (
    <div className="flex items-center gap-3 border-b border-amber-900/40 bg-amber-950/30 px-4 py-2 text-sm text-amber-200/90">
      <span className="text-base">📓</span>
      <p className="flex-1">
        Harvest gravel from the riverbank, then deal it to clients when their{' '}
        <strong className="text-amber-100">craving peaks</strong> — the more desperate they
        are, the more they pay. Let one max out too long and they{' '}
        <strong className="text-amber-100">walk off</strong>.
      </p>
      <button
        onClick={close}
        className="rounded bg-amber-800/60 px-2.5 py-1 text-xs font-semibold text-amber-100 transition hover:bg-amber-700/60"
      >
        Got it
      </button>
    </div>
  )
}
