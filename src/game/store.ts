import { create } from 'zustand'
import type {
  CustomerRuntime,
  CustomerStatus,
  PickResult,
  RockTier,
  SaveData,
  SellResult,
} from './types'
import {
  AUTOSAVE_INTERVAL_MS,
  BASE_GAIN,
  CRAVE_THRESHOLD,
  DECENT_CHANCE,
  DECENT_GAIN,
  LUCKY_CHANCE,
  LUCKY_GAIN,
  MAX_TICK_DT,
  POST_SALE_CRAVING_MAX,
  POST_SALE_CRAVING_MIN,
  PRICE_BASE,
  PRICE_SLOPE,
  RANKS,
  SAVE_KEY,
  SAVE_VERSION,
  type Rank,
} from './constants'
import { CUSTOMER_DEFS } from '../data/customers'

interface GameStore {
  // ----- persisted state -----
  money: number
  inventory: Record<RockTier, number>
  customers: CustomerRuntime[]
  totalPicked: number
  totalSales: number
  totalRevenue: number
  walkedOff: number
  startedAt: number

  // ----- actions -----
  pickRock: () => PickResult
  sellTo: (id: string) => SellResult
  tick: (dt: number) => void
  save: () => void
  load: () => void
  hardReset: () => void
}

function freshCustomers(): CustomerRuntime[] {
  return CUSTOMER_DEFS.map((d) => ({
    id: d.id,
    craving: d.startCraving,
    patience: 100,
    cooldown: 0,
    status: d.startCraving >= CRAVE_THRESHOLD ? 'interested' : 'idle',
  }))
}

function defGetter(id: string) {
  const def = CUSTOMER_DEFS.find((d) => d.id === id)
  if (!def) throw new Error(`Unknown customer def: ${id}`)
  return def
}

function priceFor(budget: number, craving: number): number {
  return Math.max(1, Math.round(budget * (PRICE_BASE + PRICE_SLOPE * (craving / 100))))
}

export const useGame = create<GameStore>((set, get) => ({
  money: 0,
  inventory: { gravel: 0 },
  customers: freshCustomers(),
  totalPicked: 0,
  totalSales: 0,
  totalRevenue: 0,
  walkedOff: 0,
  startedAt: Date.now(),

  pickRock: () => {
    const roll = Math.random()
    let gain = BASE_GAIN
    let lucky = false
    if (roll < LUCKY_CHANCE) {
      gain = LUCKY_GAIN
      lucky = true
    } else if (roll < LUCKY_CHANCE + DECENT_CHANCE) {
      gain = DECENT_GAIN
    }
    set((s) => ({
      inventory: { ...s.inventory, gravel: s.inventory.gravel + gain },
      totalPicked: s.totalPicked + gain,
    }))
    return { gain, lucky }
  },

  sellTo: (id) => {
    const state = get()
    const cust = state.customers.find((c) => c.id === id)
    if (!cust) return { ok: false, reason: 'unknown' }
    const def = defGetter(id)

    if (cust.status !== 'interested' && cust.status !== 'desperate') {
      return { ok: false, reason: 'not-buying', customerName: def.name }
    }
    if (state.inventory.gravel <= 0) {
      return { ok: false, reason: 'no-stock', customerName: def.name }
    }

    const price = priceFor(def.budget, cust.craving)
    const resetCraving =
      POST_SALE_CRAVING_MIN +
      Math.random() * (POST_SALE_CRAVING_MAX - POST_SALE_CRAVING_MIN)

    set((s) => ({
      inventory: { ...s.inventory, gravel: s.inventory.gravel - 1 },
      money: s.money + price,
      totalRevenue: s.totalRevenue + price,
      totalSales: s.totalSales + 1,
      customers: s.customers.map((c) =>
        c.id === id
          ? { ...c, craving: resetCraving, patience: 100, status: 'idle' }
          : c,
      ),
    }))

    return { ok: true, price, customerName: def.name }
  },

  tick: (rawDt) => {
    const dt = Math.min(MAX_TICK_DT, rawDt)
    if (dt <= 0) return

    set((s) => {
      let walkedOff = s.walkedOff
      const customers = s.customers.map((c) => {
        const def = defGetter(c.id)

        // On a cooldown after walking off — count down, then return fresh.
        if (c.status === 'gone') {
          const cooldown = c.cooldown - dt
          if (cooldown <= 0) {
            return { ...c, status: 'idle' as const, craving: 0, patience: 100, cooldown: 0 }
          }
          return { ...c, cooldown }
        }

        let craving = c.craving + def.cravingRate * dt

        if (craving >= 100) {
          craving = 100
          const patience = c.patience - def.patienceRate * dt
          if (patience <= 0) {
            // Walked off unserved. Bad for business.
            walkedOff += 1
            return {
              ...c,
              craving: 0,
              patience: 100,
              status: 'gone' as const,
              cooldown: def.cooldown,
            }
          }
          return { ...c, craving, patience, status: 'desperate' as const }
        }

        const status: CustomerStatus = craving >= CRAVE_THRESHOLD ? 'interested' : 'idle'
        return { ...c, craving, patience: 100, status }
      })

      return { customers, walkedOff }
    })
  },

  save: () => {
    const s = get()
    const data: SaveData = {
      version: SAVE_VERSION,
      money: s.money,
      inventory: s.inventory,
      customers: s.customers,
      totalPicked: s.totalPicked,
      totalSales: s.totalSales,
      totalRevenue: s.totalRevenue,
      walkedOff: s.walkedOff,
      startedAt: s.startedAt,
      savedAt: Date.now(),
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    } catch {
      // Storage full or unavailable — fail quietly, the game keeps running.
    }
  },

  load: () => {
    let raw: string | null = null
    try {
      raw = localStorage.getItem(SAVE_KEY)
    } catch {
      return
    }
    if (!raw) return

    try {
      const data = JSON.parse(raw) as SaveData
      if (data.version !== SAVE_VERSION) return

      // Merge: keep static defs from code, restore only runtime progress by id.
      // This keeps saves valid when the roster or rates are tweaked in code.
      const merged: CustomerRuntime[] = CUSTOMER_DEFS.map((def) => {
        const saved = data.customers?.find((c) => c.id === def.id)
        if (!saved) {
          return {
            id: def.id,
            craving: def.startCraving,
            patience: 100,
            cooldown: 0,
            status: def.startCraving >= CRAVE_THRESHOLD ? 'interested' : 'idle',
          }
        }
        return {
          id: def.id,
          craving: clamp(saved.craving, 0, 100),
          patience: clamp(saved.patience, 0, 100),
          cooldown: Math.max(0, saved.cooldown ?? 0),
          status: saved.status ?? 'idle',
        }
      })

      set({
        money: num(data.money),
        inventory: { gravel: num(data.inventory?.gravel) },
        customers: merged,
        totalPicked: num(data.totalPicked),
        totalSales: num(data.totalSales),
        totalRevenue: num(data.totalRevenue),
        walkedOff: num(data.walkedOff),
        startedAt: data.startedAt || Date.now(),
      })
    } catch {
      // Corrupt save — ignore and start fresh rather than crash.
    }
  },

  hardReset: () => {
    try {
      localStorage.removeItem(SAVE_KEY)
    } catch {
      // ignore
    }
    set({
      money: 0,
      inventory: { gravel: 0 },
      customers: freshCustomers(),
      totalPicked: 0,
      totalSales: 0,
      totalRevenue: 0,
      walkedOff: 0,
      startedAt: Date.now(),
    })
  },
}))

// ----- small helpers + derived selectors -----

function clamp(n: number, lo: number, hi: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return lo
  return Math.min(hi, Math.max(lo, n))
}

function num(n: unknown): number {
  return typeof n === 'number' && !Number.isNaN(n) ? n : 0
}

export { AUTOSAVE_INTERVAL_MS, priceFor }

export interface RankProgress {
  current: Rank
  next: Rank | null
  /** 0..1 progress toward the next rank. */
  progress: number
}

export function rankProgress(totalRevenue: number): RankProgress {
  let current = RANKS[0]
  let next: Rank | null = null
  for (let i = 0; i < RANKS.length; i++) {
    if (totalRevenue >= RANKS[i].goal) {
      current = RANKS[i]
      next = RANKS[i + 1] ?? null
    }
  }
  let progress = 1
  if (next) {
    const span = next.goal - current.goal
    progress = span > 0 ? clamp((totalRevenue - current.goal) / span, 0, 1) : 0
  }
  return { current, next, progress }
}
