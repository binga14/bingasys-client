// Surface + border + radius + shadow, matching .card on bingasys.com.
// `interactive` adds the hover lift the marketing cards use; static panels
// that hold forms should leave it off so the page does not twitch while typing.
export function Card({ as: Tag = 'div', children, className, interactive = false, ...rest }) {
  const classes = ['card', interactive ? 'card--interactive' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  )
}

// The tinted rounded square that fronts a card heading (.card-ico upstream).
export function CardIcon({ children, className }) {
  return <span className={['card-ico', className].filter(Boolean).join(' ')}>{children}</span>
}
