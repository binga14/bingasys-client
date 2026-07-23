import { AtSign, MessageCircle } from 'lucide-react'

// The single source of truth for how a channel is presented. Colour is never
// the only differentiator: every badge pairs it with an icon and a text label,
// so the distinction survives greyscale, colour-blindness and screen readers.
export const PLATFORMS = {
  messenger: {
    id: 'messenger',
    label: 'Facebook',
    longLabel: 'Facebook Messenger',
    Icon: MessageCircle,
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    longLabel: 'Instagram DM',
    Icon: AtSign,
  },
}

export function platformOf(platform) {
  return PLATFORMS[platform] || PLATFORMS.messenger
}
