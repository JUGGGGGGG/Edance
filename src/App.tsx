import { useGameLoop, usePersistence } from './game/hooks'
import { TopBar } from './components/TopBar'
import { NewsTicker } from './components/NewsTicker'
import { Tutorial } from './components/Tutorial'
import { Riverbank } from './components/Riverbank'
import { CustomerPanel } from './components/CustomerPanel'

export default function App() {
  usePersistence()
  useGameLoop()

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-slate-200">
      <TopBar />
      <NewsTicker />
      <Tutorial />

      <main className="grid flex-1 grid-cols-1 gap-4 overflow-hidden p-4 lg:grid-cols-[1.1fr_1fr]">
        <Riverbank />
        <CustomerPanel />
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/60 px-4 py-1.5 text-center text-[10px] uppercase tracking-widest text-slate-600">
        PEBBLE — Phase 1 · the rock trade waits for no one · progress auto-saved
      </footer>
    </div>
  )
}
