import type { CustomerDef, CustomerStatus } from '../game/types'

// ---------------------------------------------------------------------------
// The Riverbank's regulars. Five clients, each with a distinct craving cadence
// and tolerance, so the player is always juggling overlapping demand windows.
// Played 100% straight: these are people with a serious gravel problem.
// ---------------------------------------------------------------------------

export const CUSTOMER_DEFS: CustomerDef[] = [
  {
    id: 'pete',
    name: '"Gritty" Pete',
    avatar: '🧱',
    bio: 'Retired mason. Says he can quit anytime.',
    preferred: 'gravel',
    cravingRate: 3.6, // burns through stone fast
    patienceRate: 6,
    budget: 6,
    cooldown: 18,
    startCraving: 24,
  },
  {
    id: 'marlena',
    name: 'Marlena Shale',
    avatar: '💎',
    bio: 'Collector. Refined tastes, short fuse.',
    preferred: 'gravel',
    cravingRate: 1.6, // slow burn, deep pockets
    patienceRate: 12, // will not be kept waiting
    budget: 22,
    cooldown: 26,
    startCraving: 0,
  },
  {
    id: 'chip',
    name: 'Chip Sandoval',
    avatar: '🪨',
    bio: 'Twitchy. Always checking over his shoulder.',
    preferred: 'gravel',
    cravingRate: 2.7,
    patienceRate: 9,
    budget: 10,
    cooldown: 20,
    startCraving: 10,
  },
  {
    id: 'doris',
    name: 'Doris Flint',
    avatar: '👵',
    bio: 'Sweet old lady. Heavier user than she lets on.',
    preferred: 'gravel',
    cravingRate: 2.1,
    patienceRate: 5, // patient, bless her
    budget: 14,
    cooldown: 22,
    startCraving: 0,
  },
  {
    id: 'brennan',
    name: '"Boulder" Brennan',
    avatar: '🗿',
    bio: 'Big spender. Waits for the good stuff.',
    preferred: 'gravel',
    cravingRate: 1.2, // rarely peaks, but pays huge when he does
    patienceRate: 4,
    budget: 32,
    cooldown: 30,
    startCraving: 0,
  },
]

// ---------------------------------------------------------------------------
// Status-driven dialogue. Pools are shared; each client deterministically pulls
// one line per status (no flicker, but varied across the roster). Deadpan only.
// ---------------------------------------------------------------------------

const LINES: Record<CustomerStatus, string[]> = {
  idle: [
    "I'm clean. Don't need any gravel today.",
    'Not in the market. For now.',
    'Just window shopping the riverbed.',
    "I told my sponsor I'd stay off the aggregate.",
  ],
  interested: [
    '...is that road-grade? How much for a handful?',
    'I could maybe take a little off your hands.',
    'Been thinking about a nice chunk all morning.',
    "Don't make a scene. Just slide me the gravel.",
  ],
  desperate: [
    "Please. I haven't held a decent stone in hours.",
    "I'll pay anything. ANYTHING. Just one pebble.",
    'My hands are shaking. I need it. Now.',
    "Don't do this to me. I know you've got rocks.",
  ],
  gone: [
    '[Left to find another supplier.]',
    '[Last seen heading toward a Federal Erosion Bureau field office.]',
    '[Muttering. Will be back when the craving returns.]',
    '[Walked off. Bad for business.]',
  ],
}

/** Stable hash so a given client + status always shows the same line. */
function hashIndex(seed: string, len: number): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0
  }
  return Math.abs(h) % len
}

export function lineFor(customerId: string, status: CustomerStatus): string {
  const pool = LINES[status]
  return pool[hashIndex(customerId + status, pool.length)]
}
