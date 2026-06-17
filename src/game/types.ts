// ---------------------------------------------------------------------------
// PEBBLE — core type definitions
//
// Phase 1 ships a single rock tier (Common Gravel), but the data model is kept
// deliberately extensible (Record<RockTier, number>, tiered customer
// preferences) so later phases can layer in processing and higher tiers
// without reshaping saved games.
// ---------------------------------------------------------------------------

export type RockTier = 'gravel'

export type CustomerStatus =
  | 'idle' // craving too low — not in the market
  | 'interested' // craving past the buying threshold — will deal
  | 'desperate' // craving maxed — pays top dollar but patience is draining
  | 'gone' // walked off unserved — on a cooldown before returning

/** Static personality of a client — defined in code, never mutated at runtime. */
export interface CustomerDef {
  id: string
  name: string
  avatar: string
  /** Deadpan one-line description shown under the name. */
  bio: string
  /** Preferred product. Phase 1: everyone wants gravel. */
  preferred: RockTier
  /** Craving gained per second. Heavier users crave faster. */
  cravingRate: number
  /** Patience lost per second while desperate. Twitchy clients bleed fast. */
  patienceRate: number
  /** Base price paid at the buying threshold; scales up with craving. */
  budget: number
  /** Seconds a client stays away after walking off unserved. */
  cooldown: number
  /** Where craving starts on a fresh game, so windows stagger. */
  startCraving: number
}

/** Mutable, per-customer runtime state — this is what gets saved. */
export interface CustomerRuntime {
  id: string
  craving: number // 0..100
  patience: number // 0..100 (only drains while desperate)
  cooldown: number // seconds left until they return when status === 'gone'
  status: CustomerStatus
}

export interface SaveData {
  version: number
  money: number
  inventory: Record<RockTier, number>
  customers: CustomerRuntime[]
  totalPicked: number
  totalSales: number
  totalRevenue: number
  walkedOff: number
  startedAt: number
  savedAt: number
}

export interface PickResult {
  gain: number
  lucky: boolean
}

export interface SellResult {
  ok: boolean
  price?: number
  reason?: 'no-stock' | 'not-buying' | 'unknown'
  customerName?: string
}
