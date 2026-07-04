import { useState } from 'react'
import { useGame } from '../game/store'
import { CODEX, UPGRADES } from '../data/content'
import { HolderChat } from './HolderChat'
import { UpgradeShop } from './UpgradeShop'
import { Codex } from './Codex'

type Tab = 'holders' | 'upgrades' | 'codex'

export function SidePanel() {
  const [tab, setTab] = useState<Tab>('holders')
  const ownedCount = useGame((s) => s.upgradesOwned.length)
  const codexUnlocked = useGame((s) => s.codexUnlocked)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'holders', label: 'Holder Chat' },
    { id: 'upgrades', label: `Upgrades ${ownedCount}/${UPGRADES.length}` },
    { id: 'codex', label: `Scam Codex ${codexUnlocked}/${CODEX.length}` },
  ]

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <div className="mb-3 flex gap-1 rounded-lg bg-slate-900 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
              tab === t.id
                ? 'bg-slate-700 text-stone-100'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'holders' && <HolderChat />}
      {tab === 'upgrades' && <UpgradeShop />}
      {tab === 'codex' && <Codex />}
    </section>
  )
}
