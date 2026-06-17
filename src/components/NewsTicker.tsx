import { NEWS_HEADLINES } from '../data/news'

const SEP = '   ◆   '

/**
 * An infinitely scrolling marquee. The content is duplicated and the track is
 * animated -50%, so the loop is seamless with pure CSS (no JS per frame).
 */
export function NewsTicker() {
  const line = NEWS_HEADLINES.join(SEP)
  return (
    <div className="relative flex items-center gap-3 overflow-hidden border-y border-slate-800 bg-black/60 px-3 py-1.5 text-xs">
      <span className="shrink-0 rounded bg-red-700 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
        F.E.B. WIRE
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div className="animate-ticker flex w-max whitespace-nowrap text-slate-400">
          <span>{line}{SEP}</span>
          <span aria-hidden>{line}{SEP}</span>
        </div>
      </div>
    </div>
  )
}
