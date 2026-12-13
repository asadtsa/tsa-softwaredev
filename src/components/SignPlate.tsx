import type { Category } from '../types'

// Each category is represented by the real U.S. warning sign a driver would see for it.
export function SignPlate({ sign, size = 96 }: { sign: Category['sign']; size?: number }) {
  if (sign === 'school') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 4 L94 40 L94 96 L6 96 L6 40 Z" fill="#C5E125" stroke="#1f2226" strokeWidth="3" strokeLinejoin="round" />
        <path d="M50 10 L88 42 L88 90 L12 90 L12 42 Z" fill="none" stroke="#1f2226" strokeWidth="2.5" strokeLinejoin="round" />
        {/* two walking children */}
        <g fill="#1f2226">
          <circle cx="40" cy="42" r="5" />
          <path d="M36 49h9l3 14 6 15h-6l-5-12-3 6-6 6h-6l7-9 2-9-5 4-5-1z" />
          <circle cx="62" cy="47" r="4.4" />
          <path d="M58 53h8l2 12 5 13h-5l-4-10-2 4-5 6h-5l6-8 1-8-4 3-4-1z" />
        </g>
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="15" y="15" width="70" height="70" rx="6" transform="rotate(45 50 50)" fill="#FFC72C" stroke="#1f2226" strokeWidth="3" />
      <rect x="20" y="20" width="60" height="60" rx="4" transform="rotate(45 50 50)" fill="none" stroke="#1f2226" strokeWidth="2.5" />
      {sign === 'intersection' && <path d="M45 24h10v21h21v10H55v21H45V55H24V45h21z" fill="#1f2226" />}
      {sign === 'merge' && (
        <g fill="none" stroke="#1f2226" strokeWidth="7" strokeLinecap="butt">
          <path d="M57 78V30" />
          <path d="M57 58 C57 50 44 46 38 40" />
          <path d="M45 30 L57 20 L69 30" fill="#1f2226" strokeWidth="0" />
        </g>
      )}
      {sign === 'signal' && (
        <g>
          <rect x="40" y="24" width="20" height="52" rx="5" fill="#1f2226" />
          <circle cx="50" cy="34" r="5.5" fill="#E0262B" />
          <circle cx="50" cy="50" r="5.5" fill="#FFC72C" />
          <circle cx="50" cy="66" r="5.5" fill="#2DBE6C" />
        </g>
      )}
    </svg>
  )
}
