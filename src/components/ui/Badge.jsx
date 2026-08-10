// Pill label, shaped like .intent-chip on bingasys.com.
// tone: neutral | accent | ok | info | warn | danger
export function Badge({ children, className, tone = 'neutral', swatch = false }) {
  const classes = ['badge', `badge--${tone}`, className].filter(Boolean).join(' ')

  return (
    <span className={classes}>
      {swatch && <span className="badge-swatch" aria-hidden="true" />}
      {children}
    </span>
  )
}
