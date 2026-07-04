import { WHITEPAPER_LINES } from '../data/content'

const SEP = '   ◆   '

/**
 * An infinitely scrolling marquee of the coin's whitepaper. The content is
 * duplicated and the track is animated -50%, so the loop is seamless with
 * pure CSS (no JS per frame).
 */
export function NewsTicker() {
  const line = WHITEPAPER_LINES.join(SEP)
  return (
    <div className="relative flex items-center gap-3 overflow-hidden border-y border-slate-800 bg-black/60 px-3 py-1.5 text-xs">
      <span className="shrink-0 rounded bg-indigo-700 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
        WHITEPAPER v7.2 (FINAL)
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div
          className="animate-ticker flex w-max whitespace-nowrap text-slate-400"
          style={{ animationDuration: '240s' }}
        >
          <span>{line}{SEP}</span>
          <span aria-hidden>{line}{SEP}</span>
        </div>
      </div>
    </div>
  )
}
