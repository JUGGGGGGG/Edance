// ---------------------------------------------------------------------------
// Tunable knobs for the pump-and-rug loop. Kept in one place so balancing is
// a matter of editing numbers, not hunting through logic.
// ---------------------------------------------------------------------------

export const SAVE_KEY = 'rugpull.save.v1'
export const SAVE_VERSION = 1
export const AUTOSAVE_INTERVAL_MS = 4000

/** Max dt fed to the sim in one tick, so a backgrounded tab doesn't
 *  fast-forward the coin straight into an exposure on return. */
export const MAX_TICK_DT = 0.1

// ----- hype: the pump -----

/** Hype gained per shill click. */
export const SHILL_HYPE_GAIN = 9
/** Chance a shill goes viral for a bigger hit. */
export const VIRAL_CHANCE = 0.07
export const VIRAL_HYPE_GAIN = 24
/** Hype bleed per second — keep clicking or automate with upgrades. */
export const HYPE_DECAY = 5
/** Passive hype per second per owned upgrade — the idle unlock. */
export const PASSIVE_HYPE_PER_UPGRADE = 0.3

// ----- growth: holders pile in while hype is high -----

export const START_MARKET_CAP = 40
export const START_HOLDERS = 3
export const START_HYPE = 25
export const HOLDER_BASE_RATE = 2.5
/** Compounding term — crowds attract crowds. */
export const HOLDER_COMPOUND = 0.04
/** Dollars of market cap per holder-second at full hype. */
export const BUYIN_RATE = 0.2
/** Every owned upgrade multiplies growth by this. */
export const UPGRADE_GROWTH_FACTOR = 1.28

// ----- suspicion: the clock you are racing -----

export const SUS_BASE = 0.45 // per second, just for existing
export const SUS_PER_UPGRADE = 0.09 // scam infrastructure draws eyes
export const SUS_PER_SHILL = 0.45 // shilling harder draws eyes too
/** Big market caps attract sleuths: + marketCap / DIVISOR, capped. */
export const SUS_MCAP_DIVISOR = 4000
export const SUS_MCAP_CAP = 1.6
/** Chat mood thresholds. */
export const SUS_NERVOUS = 35
export const SUS_PANIC = 70
/** Above SUS_PANIC, holders and market cap bleed out (fraction/sec at max). */
export const PANIC_HOLDER_BLEED = 0.22
export const PANIC_MCAP_BLEED = 0.3

// ----- settling a run -----

/** Share of market cap you extract on a rug. */
export const LIQUIDITY_SHARE = 0.8
/** Market cap collapses to this fraction when you get exposed. */
export const EXPOSED_CRASH = 0.05

// ----- upgrades -----

export const UPGRADE_BASE_COST = 25
export const UPGRADE_COST_FACTOR = 1.55

// ----- chat & feed pacing -----

export const CHAT_MIN_GAP = 1.4 // seconds between holder messages
export const CHAT_MAX_GAP = 3.2
export const CHAT_LIMIT = 40
export const FEED_LIMIT = 7

export interface Rank {
  name: string
  goal: number // cumulative extraction required
  blurb: string
}

/** Career ladder — pure flavor + a legible money goal per tier. */
export const RANKS: Rank[] = [
  { name: 'Telegram Intern', goal: 0, blurb: 'You mute people for free.' },
  { name: 'Shill Lieutenant', goal: 250, blurb: 'Your rocket emojis land with authority.' },
  { name: 'Hype Engineer', goal: 1000, blurb: 'You can move a chart with a gm post.' },
  { name: 'Rug Architect', goal: 5000, blurb: 'You design exits like others design products.' },
  { name: 'Exit Liquidity Artisan', goal: 25000, blurb: 'Hand-crafted, small-batch disappearances.' },
  { name: 'Ponzi Laureate', goal: 150000, blurb: 'Your schemes are studied. By regulators.' },
  { name: 'The Rugfather', goal: 1000000, blurb: 'Friends close. Their funds closer.' },
]
