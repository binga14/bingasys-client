import { Check, Circle } from 'lucide-react'
import { Spinner } from '../ui'

export function StatusRail({ status, loading }) {
  const steps = [
    ['Account', true],
    ['Shopify', status?.shopify_connected],
    ['Meta', status?.meta_connected],
  ]

  return (
    <div className="status-rail" aria-label="Onboarding status">
      {steps.map(([label, complete]) => (
        <span className={complete ? 'complete' : ''} key={label}>
          {loading ? <Spinner size={16} /> : complete ? <Check size={16} /> : <Circle size={16} />}
          {label}
        </span>
      ))}
    </div>
  )
}
