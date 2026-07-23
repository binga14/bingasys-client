import { Bot, RefreshCw, UserRound } from 'lucide-react'
import { PLATFORMS } from '../platforms'
import { PlatformAvatar } from './PlatformBadge'
import { relativeTime } from '../time'

export function ConversationList({
  activeId,
  conversations,
  filter,
  instagramConnected,
  loading,
  onRefresh,
  onSelect,
  onFilterChange,
}) {
  // Offering an Instagram filter with no Instagram linked would only ever
  // produce an error, so the channel filters appear once there are two.
  const filters = instagramConnected
    ? [
        { id: 'all', label: 'All' },
        { id: 'messenger', label: PLATFORMS.messenger.label },
        { id: 'instagram', label: PLATFORMS.instagram.label },
      ]
    : []

  return (
    <div className="conversation-list">
      <div className="conversation-list-header">
        {filters.length > 0 ? (
          <div className="segmented" role="tablist" aria-label="Filter by channel">
            {filters.map((option) => (
              <button
                aria-selected={filter === option.id}
                className={filter === option.id ? 'active' : ''}
                key={option.id}
                onClick={() => onFilterChange(option.id)}
                role="tab"
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="list-title">Conversations</span>
        )}
        <button
          aria-label="Refresh conversations"
          className="icon-button"
          disabled={loading}
          onClick={onRefresh}
          type="button"
        >
          <RefreshCw className={loading ? 'spin' : ''} size={16} />
        </button>
      </div>

      <div className="conversation-scroll">
        {conversations.length === 0 && !loading && (
          <p className="empty-state">
            <UserRound size={20} />
            No conversations yet. They appear here as buyers message you.
          </p>
        )}

        {conversations.map((conversation) => (
          <button
            aria-current={conversation.id === activeId}
            className={`conversation-row platform-${conversation.platform}${
              conversation.id === activeId ? ' active' : ''
            }`}
            key={`${conversation.platform}:${conversation.id}`}
            onClick={() => onSelect(conversation)}
            type="button"
          >
            <PlatformAvatar
              name={conversation.participant_name}
              platform={conversation.platform}
            />
            <span className="conversation-body">
              <span className="conversation-top">
                <strong>{conversation.participant_name}</strong>
                <small>{relativeTime(conversation.updated_time)}</small>
              </span>
              <span className="conversation-bottom">
                <small className="conversation-snippet">{conversation.snippet}</small>
                {conversation.unread_count > 0 && (
                  <span className="unread-pill">{conversation.unread_count}</span>
                )}
              </span>
              {conversation.ai_paused && (
                <span className="handled-tag">
                  <Bot size={12} />
                  You are handling this
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
