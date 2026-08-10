// Mirrors .btn / .btn-primary / .btn-ghost from bingasys.com, including the
// hover lift and the arrow nudge on trailing icons.
export function Button({
  block = false,
  children,
  className,
  size = 'md',
  type = 'button',
  variant = 'primary',
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'lg' ? 'btn-lg' : '',
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={classes} type={type} {...rest}>
      {children}
    </button>
  )
}

// Square-ish tap target for bare icons (refresh, back, show-password).
export function IconButton({ children, className, label, ...rest }) {
  return (
    <button
      aria-label={label}
      className={['icon-button', className].filter(Boolean).join(' ')}
      type="button"
      {...rest}
    >
      {children}
    </button>
  )
}
