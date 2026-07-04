import { create } from 'zustand'
import type {
  ChatMsg,
  ChatTier,
  CoinRun,
  FeedItem,
  Recap,
  SaveData,
  ShillResult,
} from './types'
import {
  AUTOSAVE_INTERVAL_MS,
  BUYIN_RATE,
  CHAT_LIMIT,
  CHAT_MAX_GAP,
  CHAT_MIN_GAP,
  EXPOSED_CRASH,
  FEED_LIMIT,
  HOLDER_BASE_RATE,
  HOLDER_COMPOUND,
  HYPE_DECAY,
  LIQUIDITY_SHARE,
  MAX_TICK_DT,
  PANIC_HOLDER_BLEED,
  PANIC_MCAP_BLEED,
  PASSIVE_HYPE_PER_UPGRADE,
  RANKS,
  SAVE_KEY,
  SAVE_VERSION,
  SHILL_HYPE_GAIN,
  START_HOLDERS,
  START_HYPE,
  START_MARKET_CAP,
  SUS_BASE,
  SUS_MCAP_CAP,
  SUS_MCAP_DIVISOR,
  SUS_NERVOUS,
  SUS_PANIC,
  SUS_PER_SHILL,
  SUS_PER_UPGRADE,
  UPGRADE_BASE_COST,
  UPGRADE_COST_FACTOR,
  UPGRADE_GROWTH_FACTOR,
  VIRAL_CHANCE,
  VIRAL_HYPE_GAIN,
  type Rank,
} from './constants'
import { CODEX, COINS, HOLDER_CHAT, SHILL_TWEETS, UPGRADES } from '../data/content'

interface GameStore {
  // ----- persisted state -----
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

  // ----- ephemeral (rebuilt each session) -----
  chat: ChatMsg[]
  feed: FeedItem[]

  // ----- actions -----
  shill: () => ShillResult
  buyUpgrade: (index: number) => boolean
  rugPull: () => void
  nextCoin: () => void
  tick: (dt: number) => void
  save: () => void
  load: () => void
  hardReset: () => void
}

// ----- content decks: shuffled, no repeats until a full cycle -----

function shuffle(arr: number[]): number[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i)
}

function makeDeck(size: number): () => number {
  let order = shuffle(range(size))
  let ptr = 0
  return () => {
    if (ptr >= order.length) {
      order = shuffle(order)
      ptr = 0
    }
    return order[ptr++]
  }
}

const nextTweet = makeDeck(SHILL_TWEETS.length)
const chatDecks: Record<ChatTier, () => number> = {
  calm: makeDeck(HOLDER_CHAT.calm.length),
  nervous: makeDeck(HOLDER_CHAT.nervous.length),
  panicking: makeDeck(HOLDER_CHAT.panicking.length),
}

const USER_HEADS = [
  'diamond', 'moon', 'ape', 'wagmi', 'hodl', 'laser', 'giga', 'degen',
  'rocket', 'fomo', 'yolo', 'ser', 'based', 'turbo', 'shrimp', 'whale',
]
const USER_TAILS = [
  'hands', 'wife', 'lord', 'king', 'boi', 'dad', 'mom', 'enjoyer',
  'maxi', 'gains', 'capital', 'brain', 'guy', 'chaser',
]

function username(): string {
  const head = USER_HEADS[Math.floor(Math.random() * USER_HEADS.length)]
  const tail = USER_TAILS[Math.floor(Math.random() * USER_TAILS.length)]
  const num = Math.random() < 0.5 ? `_${Math.floor(2 + Math.random() * 98)}` : ''
  return `${head}${tail}${num}`
}

let msgSeq = 0
let chatCooldown = 1

function tierFor(suspicion: number): ChatTier {
  if (suspicion >= SUS_PANIC) return 'panicking'
  if (suspicion >= SUS_NERVOUS) return 'nervous'
  return 'calm'
}

function chatMsg(tier: ChatTier): ChatMsg {
  return { id: msgSeq++, user: username(), text: HOLDER_CHAT[tier][chatDecks[tier]()], tier }
}

function freshRun(coinIndex: number): CoinRun {
  return {
    coinIndex,
    marketCap: START_MARKET_CAP,
    holders: START_HOLDERS,
    hype: START_HYPE,
    suspicion: 0,
    peakMarketCap: START_MARKET_CAP,
    upgradesBought: [],
    status: 'live',
  }
}

export function upgradeCost(index: number): number {
  return Math.round(UPGRADE_BASE_COST * Math.pow(UPGRADE_COST_FACTOR, index))
}

export const useGame = create<GameStore>((set, get) => {
  /** Ends the live run, pays out, unlocks the next codex entry. */
  const settle = (kind: 'rugged' | 'exposed') => {
    const s = get()
    if (s.run.status !== 'live') return

    const mcAtEnd = kind === 'exposed' ? s.run.marketCap * EXPOSED_CRASH : s.run.marketCap
    const payout = Math.max(0, Math.round(mcAtEnd * LIQUIDITY_SHARE))
    const codexIndex = s.codexUnlocked < CODEX.length ? s.codexUnlocked : null

    // The bagholders react. They always react.
    const outro = [chatMsg('panicking'), chatMsg('panicking'), chatMsg('panicking')]

    set({
      treasury: s.treasury + payout,
      totalExtracted: s.totalExtracted + payout,
      rugCount: s.rugCount + (kind === 'rugged' ? 1 : 0),
      exposedCount: s.exposedCount + (kind === 'exposed' ? 1 : 0),
      codexUnlocked: codexIndex == null ? s.codexUnlocked : s.codexUnlocked + 1,
      run: { ...s.run, marketCap: mcAtEnd, status: kind },
      chat: [...s.chat, ...outro].slice(-CHAT_LIMIT),
      lastRecap: {
        kind,
        coinIndex: s.run.coinIndex,
        payout,
        peakMarketCap: s.run.peakMarketCap,
        holders: Math.round(s.run.holders),
        redFlags: [...s.run.upgradesBought],
        codexIndex,
      },
    })
  }

  const initialOrder = shuffle(range(COINS.length))

  return {
    treasury: 0,
    totalExtracted: 0,
    rugCount: 0,
    exposedCount: 0,
    upgradesOwned: [],
    codexUnlocked: 0,
    coinOrder: initialOrder,
    coinPointer: 0,
    run: freshRun(initialOrder[0]),
    lastRecap: null,
    chat: [],
    feed: [],

    shill: () => {
      const s = get()
      if (s.run.status !== 'live') return { gain: 0, viral: false }

      const viral = Math.random() < VIRAL_CHANCE
      const gain = viral ? VIRAL_HYPE_GAIN : SHILL_HYPE_GAIN
      const tweet: FeedItem = { id: msgSeq++, text: SHILL_TWEETS[nextTweet()] }

      set((state) => ({
        run: {
          ...state.run,
          hype: clamp(state.run.hype + gain, 0, 100),
          suspicion: clamp(state.run.suspicion + SUS_PER_SHILL, 0, 100),
        },
        feed: [...state.feed, tweet].slice(-FEED_LIMIT),
      }))
      return { gain, viral }
    },

    buyUpgrade: (index) => {
      const s = get()
      if (index < 0 || index >= UPGRADES.length) return false
      if (s.upgradesOwned.includes(index)) return false
      const cost = upgradeCost(index)
      if (s.treasury < cost) return false

      set((state) => ({
        treasury: state.treasury - cost,
        upgradesOwned: [...state.upgradesOwned, index],
        run:
          state.run.status === 'live'
            ? { ...state.run, upgradesBought: [...state.run.upgradesBought, index] }
            : state.run,
      }))
      return true
    },

    rugPull: () => settle('rugged'),

    nextCoin: () => {
      const s = get()
      let pointer = s.coinPointer + 1
      let order = s.coinOrder
      if (pointer >= order.length) {
        order = shuffle(order)
        pointer = 0
      }
      chatCooldown = 1
      set({
        coinOrder: order,
        coinPointer: pointer,
        run: freshRun(order[pointer]),
        chat: [],
        feed: [],
        lastRecap: null,
      })
    },

    tick: (rawDt) => {
      const dt = Math.min(MAX_TICK_DT, rawDt)
      if (dt <= 0) return
      if (get().run.status !== 'live') return

      chatCooldown -= dt
      const spawnChat = chatCooldown <= 0
      if (spawnChat) {
        chatCooldown = CHAT_MIN_GAP + Math.random() * (CHAT_MAX_GAP - CHAT_MIN_GAP)
      }

      set((s) => {
        const owned = s.upgradesOwned.length
        const growthMult = Math.pow(UPGRADE_GROWTH_FACTOR, owned)
        const run = { ...s.run }

        // Hype bleeds; upgrades shill for you.
        run.hype = clamp(
          run.hype + (PASSIVE_HYPE_PER_UPGRADE * owned - HYPE_DECAY) * dt,
          0,
          100,
        )

        // Holders pile in while hype is high; crowds attract crowds.
        const drive = Math.pow(run.hype / 100, 1.2)
        run.holders += drive * (HOLDER_BASE_RATE + run.holders * HOLDER_COMPOUND) * growthMult * dt
        run.marketCap += run.holders * (run.hype / 100) * BUYIN_RATE * growthMult * dt

        // Suspicion only ever climbs. Big caps attract sleuths.
        const susRate =
          SUS_BASE +
          SUS_PER_UPGRADE * owned +
          Math.min(SUS_MCAP_CAP, run.marketCap / SUS_MCAP_DIVISOR)
        run.suspicion = clamp(run.suspicion + susRate * dt, 0, 100)

        // Past the panic line, holders start dumping.
        if (run.suspicion >= SUS_PANIC) {
          const panic = (run.suspicion - SUS_PANIC) / (100 - SUS_PANIC)
          run.holders = Math.max(1, run.holders * (1 - panic * PANIC_HOLDER_BLEED * dt))
          run.marketCap = Math.max(0, run.marketCap * (1 - panic * PANIC_MCAP_BLEED * dt))
        }

        run.peakMarketCap = Math.max(run.peakMarketCap, run.marketCap)

        const chat = spawnChat
          ? [...s.chat, chatMsg(tierFor(run.suspicion))].slice(-CHAT_LIMIT)
          : s.chat

        return { run, chat }
      })

      // Suspicion maxed → the thread drops, the coin dies, you keep crumbs.
      if (get().run.suspicion >= 100) settle('exposed')
    },

    save: () => {
      const s = get()
      const data: SaveData = {
        version: SAVE_VERSION,
        treasury: s.treasury,
        totalExtracted: s.totalExtracted,
        rugCount: s.rugCount,
        exposedCount: s.exposedCount,
        upgradesOwned: s.upgradesOwned,
        codexUnlocked: s.codexUnlocked,
        coinOrder: s.coinOrder,
        coinPointer: s.coinPointer,
        run: s.run,
        lastRecap: s.lastRecap,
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

        // Sanitize: content arrays may be rebalanced between sessions, so
        // clamp every saved index into today's valid range.
        const validUpgrade = (i: unknown): i is number =>
          typeof i === 'number' && i >= 0 && i < UPGRADES.length
        const owned = Array.isArray(data.upgradesOwned)
          ? [...new Set(data.upgradesOwned.filter(validUpgrade))]
          : []

        let order = Array.isArray(data.coinOrder)
          ? data.coinOrder.filter((i) => typeof i === 'number' && i >= 0 && i < COINS.length)
          : []
        if (order.length !== COINS.length) order = shuffle(range(COINS.length))
        const pointer = clamp(num(data.coinPointer), 0, order.length - 1)

        const savedRun = data.run
        const run: CoinRun =
          savedRun && typeof savedRun.coinIndex === 'number' && COINS[savedRun.coinIndex]
            ? {
                coinIndex: savedRun.coinIndex,
                marketCap: Math.max(0, num(savedRun.marketCap)),
                holders: Math.max(1, num(savedRun.holders)),
                hype: clamp(num(savedRun.hype), 0, 100),
                suspicion: clamp(num(savedRun.suspicion), 0, 100),
                peakMarketCap: Math.max(0, num(savedRun.peakMarketCap)),
                upgradesBought: Array.isArray(savedRun.upgradesBought)
                  ? savedRun.upgradesBought.filter(validUpgrade)
                  : [],
                status:
                  savedRun.status === 'rugged' || savedRun.status === 'exposed'
                    ? savedRun.status
                    : 'live',
              }
            : freshRun(order[pointer])

        set({
          treasury: num(data.treasury),
          totalExtracted: num(data.totalExtracted),
          rugCount: num(data.rugCount),
          exposedCount: num(data.exposedCount),
          upgradesOwned: owned,
          codexUnlocked: clamp(num(data.codexUnlocked), 0, CODEX.length),
          coinOrder: order,
          coinPointer: pointer,
          run,
          lastRecap: data.lastRecap ?? null,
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
      const order = shuffle(range(COINS.length))
      chatCooldown = 1
      set({
        treasury: 0,
        totalExtracted: 0,
        rugCount: 0,
        exposedCount: 0,
        upgradesOwned: [],
        codexUnlocked: 0,
        coinOrder: order,
        coinPointer: 0,
        run: freshRun(order[0]),
        lastRecap: null,
        chat: [],
        feed: [],
      })
    },
  }
})

// ----- small helpers + derived selectors -----

function clamp(n: number, lo: number, hi: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return lo
  return Math.min(hi, Math.max(lo, n))
}

function num(n: unknown): number {
  return typeof n === 'number' && !Number.isNaN(n) ? n : 0
}

export { AUTOSAVE_INTERVAL_MS }

export interface RankProgress {
  current: Rank
  next: Rank | null
  /** 0..1 progress toward the next rank. */
  progress: number
}

export function rankProgress(totalExtracted: number): RankProgress {
  let current = RANKS[0]
  let next: Rank | null = null
  for (let i = 0; i < RANKS.length; i++) {
    if (totalExtracted >= RANKS[i].goal) {
      current = RANKS[i]
      next = RANKS[i + 1] ?? null
    }
  }
  let progress = 1
  if (next) {
    const span = next.goal - current.goal
    progress = span > 0 ? clamp((totalExtracted - current.goal) / span, 0, 1) : 0
  }
  return { current, next, progress }
}
