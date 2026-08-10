import { Check, Circle } from 'lucide-react'

export function ChannelStatus({ connected, icon, label, value }) {
  return (
    <div className={connected ? 'channel-status connected' : 'channel-status'}>
      <span className="channel-icon">{icon}</span>
      <span>
        <strong>{label}</strong>
        <small>{connected ? value || 'Connected' : value || 'Not connected'}</small>
      </span>
      {connected ? <Check size={18} /> : <Circle size={18} />}
    </div>
  )
}
