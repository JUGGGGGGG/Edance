import { useEffect } from 'react'
import { useGame, AUTOSAVE_INTERVAL_MS } from './store'

/**
 * Drives the simulation with a requestAnimationFrame loop, feeding a clamped
 * delta-time into the store's `tick`. Cleans up on unmount (and survives
 * StrictMode's double-mount unscathed — the cleanup cancels the orphaned frame).
 */
export function useGameLoop(): void {
  const tick = useGame((s) => s.tick)

  useEffect(() => {
    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      tick(dt)
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [tick])
}

/** Loads any save on mount, then auto-saves on an interval, on tab-hide, and on unload. */
export function usePersistence(): void {
  useEffect(() => {
    useGame.getState().load()

    const save = () => useGame.getState().save()
    const id = window.setInterval(save, AUTOSAVE_INTERVAL_MS)

    const onHide = () => {
      if (document.visibilityState === 'hidden') save()
    }
    window.addEventListener('visibilitychange', onHide)
    window.addEventListener('beforeunload', save)

    return () => {
      window.clearInterval(id)
      window.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('beforeunload', save)
      save()
    }
  }, [])
}
