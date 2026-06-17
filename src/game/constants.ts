// ---------------------------------------------------------------------------
// Tunable knobs for the Phase 1 loop. Kept in one place so balancing is a
// matter of editing numbers, not hunting through logic.
// ---------------------------------------------------------------------------

export const SAVE_KEY = 'pebble.save.v1'
export const SAVE_VERSION = 1
export const AUTOSAVE_INTERVAL_MS = 4000

/** A client below this craving won't deal. */
export const CRAVE_THRESHOLD = 35

/** Price multiplier curve: price = budget * (BASE + SLOPE * craving/100). */
export const PRICE_BASE = 0.5
export const PRICE_SLOPE = 1.5

/** Riverbank harvest odds. */
export const LUCKY_CHANCE = 0.06 // a fat seam
export const LUCKY_GAIN = 5
export const DECENT_CHANCE = 0.2 // a good handful
export const DECENT_GAIN = 2
export const BASE_GAIN = 1

/** Where craving lands right after a sale. */
export const POST_SALE_CRAVING_MIN = 0
export const POST_SALE_CRAVING_MAX = 12

/** Max dt fed to the sim in one tick, so a backgrounded tab doesn't fast-forward
 *  every client into a desperate meltdown on return. */
export const MAX_TICK_DT = 0.1

export interface Rank {
  name: string
  goal: number // cumulative revenue required
  blurb: string
}

/** Phase 1 progression — pure flavor + a legible money goal per tier. */
export const RANKS: Rank[] = [
  { name: 'Riverbank Rookie', goal: 0, blurb: 'You and a bucket of wet stones.' },
  { name: 'Corner Pebbler', goal: 100, blurb: 'Word is getting around the block.' },
  { name: 'Gravel Runner', goal: 350, blurb: 'Moving weight, one handful at a time.' },
  { name: 'Stone Slinger', goal: 800, blurb: 'The regulars know your name.' },
  { name: 'Aggregate Baron', goal: 2000, blurb: 'A serious player in the rock trade.' },
  { name: 'Pebble Kingpin', goal: 5000, blurb: 'They whisper about you down at the F.E.B.' },
]
