import type { ChatMessage } from '../types'

function isOwnMessage(message: ChatMessage): boolean {
  return message.sender_type === 'visitor' || message.sender_type === 'user'
}

function spoken(message: ChatMessage): string {
  if (message.sender_type === 'system' && message.content_type !== 'auto_response') {
    return message.content
  }
  return message.sender_name ? `${message.sender_name}: ${message.content}` : message.content
}

/**
 * Text for the chat's polite live region when the message list changes from
 * `prev` to `next`, or null when nothing should be announced (WCAG 4.1.3).
 *
 * Announces every message from someone else whose id was not on screen
 * before (including several landing in one render, or replies missed during
 * a reconnect). The first load into an empty list, the person's own sends
 * and send acknowledgements stay silent, so a screen reader is not flooded.
 * A failed send is announced by MessageBubble's own status region.
 */
export function chatAnnouncement(prev: readonly ChatMessage[], next: readonly ChatMessage[]): string | null {
  if (prev.length === 0) return null

  const before = new Set(prev.map((message) => message.id))
  const parts = next
    .filter((message) => !isOwnMessage(message) && !before.has(message.id))
    .map(spoken)

  return parts.length > 0 ? parts.join('. ') : null
}
