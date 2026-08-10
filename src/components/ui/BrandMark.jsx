import { useId } from 'react'

// The Bingasys mark from bingasys.com: a chat bubble with a sparkle on the
// indigo -> blue -> green gradient tile. Kept as a component rather than an
// <img> so it inherits sizing and never flashes in late.
export function BrandMark({ size = 30, withWordmark = false, className }) {
  // Two marks on one page (sidebar + auth) would otherwise collide on the
  // gradient's element id and the second would render unpainted.
  const gradientId = useId()

  const mark = (
    <span className="brand-mark" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366f1" />
            <stop offset="0.52" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill={`url(#${gradientId})`} />
        <path
          d="M11 13h26v16H18l-7 6v-6h0V13z"
          fill="rgba(255,255,255,0.18)"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M24 16.5l1.7 4.8 4.8 1.7-4.8 1.7L24 29.5l-1.7-4.8-4.8-1.7 4.8-1.7L24 16.5z"
          fill="#fff"
        />
      </svg>
    </span>
  )

  if (!withWordmark) {
    return mark
  }

  return (
    <span className={['brand', className].filter(Boolean).join(' ')}>
      {mark}
      <span className="brand-word">Bingasys</span>
    </span>
  )
}
