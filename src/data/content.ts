// ---------------------------------------------------------------------------
// Typed access to the generated flavor content. All coins, tweets, and chat
// lines are fictional parody; the upgrade red_flags and codex entries are the
// real educational payload.
// ---------------------------------------------------------------------------

import raw from './rug-pull-tycoon-content.json'
import type { ChatTier } from '../game/types'

export interface CoinDef {
  name: string
  ticker: string
  tagline: string
}

export interface UpgradeDef {
  name: string
  /** The funny in-game description. */
  flavor: string
  /** What this move signals in a real project — shown after purchase. */
  red_flag: string
}

export interface CodexEntry {
  title: string
  explainer: string
}

export const COINS: CoinDef[] = raw.coins
export const SHILL_TWEETS: string[] = raw.shill_tweets
export const HOLDER_CHAT: Record<ChatTier, string[]> = raw.holder_chat
export const WHITEPAPER_LINES: string[] = raw.whitepaper_lines
export const UPGRADES: UpgradeDef[] = raw.upgrades
export const CODEX: CodexEntry[] = raw.codex
