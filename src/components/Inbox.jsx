import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api'
import { ConversationList } from './ConversationList'
import { MessageThread } from './MessageThread'
import { Banner, Eyebrow } from './ui'

const CONVERSATION_POLL_MS = 20000
const THREAD_POLL_MS = 10000
const MARK_SEEN_INTERVAL_MS = 30000

export function Inbox({ instagramConnected, metaConnected, token }) {
  const [filter, setFilter] = useState('all')
  const [conversations, setConversations] = useState([])
  const [active, setActive] = useState(null)
  const [thread, setThread] = useState(null)
  const [listLoading, setListLoading] = useState(false)
  const [threadLoading, setThreadLoading] = useState(false)
  const [error, setError] = useState('')
  const [threadError, setThreadError] = useState('')
  const [warnings, setWarnings] = useState([])
  // Mirror of `active` for the polling timers, which close over their first
  // render otherwise and would keep refreshing a thread the user has left.
  const activeRef = useRef(null)
  const markSeenAtRef = useRef({})

  useEffect(() => {
    activeRef.current = active
  }, [active])

  const loadConversations = useCallback(
    async ({ quiet = false } = {}) => {
      if (!metaConnected) {
        return
      }
      if (!quiet) {
        setListLoading(true)
      }
      try {
        const data = await apiRequest(`/api/inbox/conversations?platform=${filter}`, { token })
        setConversations(normalizeUnreadCounts(data.conversations || [], activeRef.current))
        setWarnings(data.errors || [])
        setError('')
      } catch (err) {
        setError(err.message)
      } finally {
        setListLoading(false)
      }
    },
    [filter, metaConnected, token],
  )

  const loadThread = useCallback(
    async (conversation, { quiet = false } = {}) => {
      if (!conversation) {
        return
      }
      if (!quiet) {
        setThreadLoading(true)
      }
      try {
        const markSeen = shouldMarkSeen(conversation, quiet, activeRef.current, markSeenAtRef)
        const params = new URLSearchParams({
          platform: conversation.platform,
          mark_seen: markSeen ? 'true' : 'false',
        })
        const data = await apiRequest(
          `/api/inbox/conversations/${encodeURIComponent(conversation.id)}/messages?${params}`,
          { token },
        )
        // A slow response for a thread the user already navigated away from
        // must not overwrite what they are looking at now.
        if (activeRef.current?.id === conversation.id) {
          setThread(data)
          setThreadError('')
          setConversations((current) => normalizeUnreadCounts(current, conversation))
        }
      } catch (err) {
        if (activeRef.current?.id === conversation.id) {
          setThreadError(err.message)
        }
      } finally {
        setThreadLoading(false)
      }
    },
    [token],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadConversations()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadConversations])

  // Poll while the tab is visible; a backgrounded tab should not burn Graph quota.
  useEffect(() => {
    if (!metaConnected) {
      return undefined
    }
    const tick = () => {
      if (document.visibilityState !== 'visible') {
        return
      }
      loadConversations({ quiet: true })
      if (activeRef.current) {
        loadThread(activeRef.current, { quiet: true })
      }
    }
    const listTimer = window.setInterval(tick, CONVERSATION_POLL_MS)
    const threadTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && activeRef.current) {
        loadThread(activeRef.current, { quiet: true })
      }
    }, THREAD_POLL_MS)
    return () => {
      window.clearInterval(listTimer)
      window.clearInterval(threadTimer)
    }
  }, [loadConversations, loadThread, metaConnected])

  const selectConversation = (conversation) => {
    setActive(conversation)
    setThread(null)
    setThreadError('')
    setConversations((current) =>
      current.map((item) =>
        item.id === conversation.id && item.platform === conversation.platform
          ? { ...item, unread_count: 0 }
          : item,
      ),
    )
    loadThread(conversation)
  }

  const sendReply = async (text) => {
    if (!active) {
      return
    }
    try {
      await apiRequest(`/api/inbox/conversations/${encodeURIComponent(active.id)}/reply`, {
        method: 'POST',
        token,
        body: { text, platform: active.platform },
      })
      setThreadError('')
      await loadThread(active, { quiet: true })
      await loadConversations({ quiet: true })
    } catch (err) {
      setThreadError(err.message)
    }
  }

  const setAiEnabled = async (enabled) => {
    if (!active) {
      return
    }
    try {
      await apiRequest(`/api/inbox/conversations/${encodeURIComponent(active.id)}/ai`, {
        method: 'POST',
        token,
        body: { enabled, platform: active.platform },
      })
      await loadThread(active, { quiet: true })
      await loadConversations({ quiet: true })
    } catch (err) {
      setThreadError(err.message)
    }
  }

  if (!metaConnected) {
    return (
      <div className="section-heading">
        <div>
          <Eyebrow>Inbox</Eyebrow>
          <h1>Connect a Facebook Page to see your chats.</h1>
          <p className="muted-value">
            Open Account settings and connect Meta. Messenger and Instagram conversations
            appear here once a Page is linked.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`inbox${active ? ' thread-open' : ''}`}>
      {error && (
        <Banner className="inbox-banner" tone="error">
          {error}
        </Banner>
      )}
      {warnings.map((warning) => (
        <Banner className="inbox-banner" key={warning} tone="warning">
          {warning}
        </Banner>
      ))}

      <div className="inbox-panes">
        <ConversationList
          activeId={active?.id}
          conversations={conversations}
          filter={filter}
          instagramConnected={instagramConnected}
          loading={listLoading}
          onFilterChange={setFilter}
          onRefresh={() => loadConversations()}
          onSelect={selectConversation}
        />
        <MessageThread
          key={active ? `${active.platform}:${active.id}` : 'empty'}
          conversation={active}
          error={threadError}
          loading={threadLoading}
          onBack={() => setActive(null)}
          onSetAiEnabled={setAiEnabled}
          onSend={sendReply}
          thread={thread}
        />
      </div>
    </div>
  )
}

function normalizeUnreadCounts(conversations, active) {
  if (!active) {
    return conversations
  }
  return conversations.map((conversation) =>
    conversation.id === active.id && conversation.platform === active.platform
      ? { ...conversation, unread_count: 0 }
      : conversation,
  )
}

function shouldMarkSeen(conversation, quiet, active, markSeenAtRef) {
  if (!active || active.id !== conversation.id || active.platform !== conversation.platform) {
    return false
  }
  if (!quiet) {
    markSeenAtRef.current[conversationKey(conversation)] = Date.now()
    return true
  }

  const key = conversationKey(conversation)
  const now = Date.now()
  const lastMarkedAt = markSeenAtRef.current[key] || 0
  if (now - lastMarkedAt < MARK_SEEN_INTERVAL_MS) {
    return false
  }
  markSeenAtRef.current[key] = now
  return true
}

function conversationKey(conversation) {
  return `${conversation.platform}:${conversation.id}`
}
