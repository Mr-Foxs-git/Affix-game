import { MAX_GUESSES } from '../game/scoring'
import type { Metal } from '../game/types'

const METALS: Record<Metal, { stops: string[]; stroke: string; text: string }> = {
  platinum: { stops: ['#FBFCFE', '#C9D3DF', '#8E9FB3', '#D9E1EA', '#7C8DA2'], stroke: '#5E738C', text: '#4D6F94' },
  gold: { stops: ['#FFF4C2', '#F2C94C', '#C8921A', '#F6D66B', '#A8740F'], stroke: '#8A5D06', text: '#8A5D06' },
  silver: { stops: ['#FFFFFF', '#D8D8D8', '#9A9A9A', '#E4E4E4', '#8A8A8A'], stroke: '#6B6B6B', text: '#555555' },
  bronze: { stops: ['#F6D3B0', '#D08B4E', '#9A5A26', '#E0A46D', '#7F4617'], stroke: '#6B3A12', text: '#80461A' },
}

const PATH = 'M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z'

export function metalTextColor(metal: Metal) {
  return METALS[metal].text
}

/** A row of 6 star slots, `count` of them filled with the metal. */
export function Stars({ count, metal, size = 24 }: { count: number; metal: Metal; size?: number }) {
  const m = METALS[metal]
  const id = `wp-${metal}`
  return (
    <div role="img" aria-label={`${count} of ${MAX_GUESSES} ${metal} stars`} className="flex gap-[3px]">
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            {m.stops.map((c, i) => (
              <stop key={i} offset={[0, 0.35, 0.55, 0.75, 1][i]} stopColor={c} />
            ))}
          </linearGradient>
        </defs>
      </svg>
      {Array.from({ length: MAX_GUESSES }, (_, i) =>
        i < count ? (
          <svg key={i} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
            <path d={PATH} fill={`url(#${id})`} stroke={m.stroke} strokeWidth="0.9" />
            <path d="M12 4.6l1.9 4 4.2.5" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1" strokeLinecap="round" />
          </svg>
        ) : (
          <svg key={i} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
            <path d={PATH} fill="none" stroke="#C9CCD1" strokeWidth="1.5" />
          </svg>
        ),
      )}
    </div>
  )
}
