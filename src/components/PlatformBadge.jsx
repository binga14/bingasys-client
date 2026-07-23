import { platformOf } from '../platforms'

export function PlatformBadge({ platform, size = 14, withLabel = false }) {
  const { id, label, longLabel, Icon } = platformOf(platform)

  if (withLabel) {
    return (
      <span className={`platform-chip platform-${id}`}>
        <Icon size={size} aria-hidden="true" />
        {label}
      </span>
    )
  }

  return (
    <span className={`platform-dot platform-${id}`} title={longLabel}>
      <Icon size={size} aria-hidden="true" />
      <span className="sr-only">{longLabel}</span>
    </span>
  )
}

export function PlatformAvatar({ name, platform }) {
  const { id, longLabel, Icon } = platformOf(platform)
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?'

  return (
    <span className={`platform-avatar platform-${id}`}>
      <span className="platform-avatar-initial" aria-hidden="true">
        {initial}
      </span>
      <span className="platform-avatar-badge">
        <Icon size={11} aria-hidden="true" />
      </span>
      <span className="sr-only">{longLabel}</span>
    </span>
  )
}
