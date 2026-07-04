// ---------------------------------------------------------------------------
// RUG PULL TYCOON — core type definitions
//
// One coin is live at a time (a "run"). Treasury, owned upgrades, and codex
// progress persist across runs; the run itself is also saved so a reload
// resumes mid-pump.
// ---------------------------------------------------------------------------

export type RunStatus =
  | 'live' // pumping — shill, buy upgrades, decide when to pull
  | 'rugged' // you drained the pool and vanished
  | 'exposed' // suspicion hit 100 first — the community called it

export type ChatTier = 'calm' | 'nervous' | 'panicking'

/** Mutable state of the currently live (or just-ended) coin. */
export interface CoinRun {
  /** Index into COINS for name/ticker/tagline. */
  coinIndex: number
  marketCap: number
  holders: number
  hype: number // 0..100 — drives growth, decays without shilling
  suspicion: number // 0..100 — at 100 the coin gets exposed
  peakMarketCap: number
  /** Upgrade indices bought during this run — recapped as red flags. */
  upgradesBought: number[]
  status: RunStatus
}

export interface ChatMsg {
  id: number
  user: string
  text: string
  tier: ChatTier
}

export interface FeedItem {
  id: number
  text: string
}

/** End-of-run summary shown in the recap modal. */
export interface Recap {
  kind: 'rugged' | 'exposed'
  coinIndex: number
  payout: number
  peakMarketCap: number
  holders: number
  /** Upgrade indices deployed this run — each one is a real-world red flag. */
  redFlags: number[]
  /** Codex entry unlocked by this run, or null once all 15 are unlocked. */
  codexIndex: number | null
}

export interface ShillResult {
  gain: number
  viral: boolean
}

export interface SaveData {
  version: number
  treasury: number
  totalExtracted: number
  rugCount: number
  exposedCount: number
  upgradesOwned: number[]
  codexUnlocked: number
  coinOrder: number[]
  coinPointer: number
  run: CoinRun
  lastRecap: Recap | null
  savedAt: number
}
