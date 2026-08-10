// Full-width message strip. tone: error | success | warning | info
// `inline` is the tighter form used inside forms and panels.
export function Banner({ children, className, inline = false, tone = 'info' }) {
  const classes = ['banner', `banner--${tone}`, inline ? 'banner--inline' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <p className={classes} role={tone === 'error' ? 'alert' : undefined}>
      {children}
    </p>
  )
}
