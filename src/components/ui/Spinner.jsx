import { RefreshCw } from 'lucide-react'

// Every loading affordance in the app was `<RefreshCw className="spin" />`.
export function Spinner({ size = 18, className }) {
  return <RefreshCw aria-hidden="true" className={['spin', className].filter(Boolean).join(' ')} size={size} />
}

// Spinner + text, for "Loading Pages" style status lines.
export function InlineStatus({ children, size = 16 }) {
  return (
    <p className="inline-status" role="status">
      <Spinner size={size} />
      {children}
    </p>
  )
}
