// The pill-with-a-dot kicker above a page title (.eyebrow on bingasys.com).
export function Eyebrow({ children, className }) {
  return (
    <span className={['eyebrow', className].filter(Boolean).join(' ')}>
      <span className="dot" aria-hidden="true" />
      {children}
    </span>
  )
}
