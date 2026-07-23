// Graph returns timestamps like "2026-07-23T10:00:00+0000", which Safari will
// not parse without a colon in the offset.
export function parseGraphTime(value) {
  if (!value) {
    return null
  }
  const normalized = value.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function relativeTime(value) {
  const date = parseGraphTime(value)
  if (!date) {
    return ''
  }

  const seconds = Math.round((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) {
    return 'now'
  }
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.round(minutes / 60)
  if (hours < 24) {
    return `${hours}h`
  }
  const days = Math.round(hours / 24)
  if (days < 7) {
    return `${days}d`
  }
  return date.toLocaleDateString()
}

export function clockTime(value) {
  const date = parseGraphTime(value)
  if (!date) {
    return ''
  }
  return date.toLocaleString([], {
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
  })
}
