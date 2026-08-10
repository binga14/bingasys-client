import { useState } from 'react'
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

export function PlatformAvatar({ avatarUrl, name, platform }) {
  const { id, longLabel, Icon } = platformOf(platform)
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?'
  // Meta's picture URLs are signed and expire. The monogram is always rendered
  // underneath, so an expired or blocked image just falls back to it.
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <span className={`platform-avatar platform-${id}`}>
      <span className="platform-avatar-initial" aria-hidden="true">
        {initial}
      </span>
      {avatarUrl && !imageFailed && (
        <img
          alt=""
          className="platform-avatar-photo"
          loading="lazy"
          onError={() => setImageFailed(true)}
          referrerPolicy="no-referrer"
          src={avatarUrl}
        />
      )}
      <span className="platform-avatar-badge">
        <Icon size={11} aria-hidden="true" />
      </span>
      <span className="sr-only">{longLabel}</span>
    </span>
  )
}
