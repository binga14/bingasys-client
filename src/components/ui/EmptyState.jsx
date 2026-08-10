// Centred icon + message for panes with nothing to show yet.
export function EmptyState({ children, className, icon, title }) {
  return (
    <div className={['empty-state', className].filter(Boolean).join(' ')}>
      {icon && <span className="empty-state-icon">{icon}</span>}
      {title && <strong>{title}</strong>}
      {children && <p>{children}</p>}
    </div>
  )
}
