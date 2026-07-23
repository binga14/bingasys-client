import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Bot, RefreshCw, Send } from 'lucide-react'
import { PlatformBadge } from './PlatformBadge'
import { clockTime } from '../time'

export function MessageThread({
  conversation,
  error,
  loading,
  onBack,
  onResumeAi,
  onSend,
  thread,
}) {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef(null)
  const composerRef = useRef(null)
  const hasPositionedRef = useRef(false)
  const hasFocusedRef = useRef(false)
  const messages = thread?.messages || []
  const lastMessageId = messages.length ? messages[messages.length - 1].id : ''

  // Stick to the newest message, the way a chat app should. Layout effect so
  // the first paint is already at the bottom instead of visibly jumping there.
  // Inbox keys this component by conversation id, so a mount is "thread opened"
  // and the draft resets on its own.
  useLayoutEffect(() => {
    const node = scrollRef.current
    if (!node || !lastMessageId) {
      return
    }

    if (hasPositionedRef.current) {
      // Later arrivals glide, so it is visible that something came in.
      node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' })
      return
    }

    node.scrollTop = node.scrollHeight
    hasPositionedRef.current = true
  }, [lastMessageId])

  // Opening a thread should leave the cursor ready to type. This waits for the
  // thread to load rather than firing on mount, because until then we do not
  // know whether replying is even allowed — focusing a box that is about to be
  // disabled just loses the focus again. The ref keeps it to once per thread so
  // polling never steals the caret back mid-sentence. Auto-focus would summon
  // the on-screen keyboard on a phone and bury the conversation just opened, so
  // it is limited to mouse/trackpad pointers.
  useLayoutEffect(() => {
    if (hasFocusedRef.current || !thread?.can_reply) {
      return
    }
    const finePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches
    if (finePointer) {
      composerRef.current?.focus()
      hasFocusedRef.current = true
    }
  }, [thread])

  if (!conversation) {
    return (
      <div className="message-thread empty">
        <p className="empty-state">Select a conversation to read and reply.</p>
      </div>
    )
  }

  const canReply = thread ? thread.can_reply : true

  const submit = async (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || sending) {
      return
    }

    setSending(true)
    try {
      await onSend(text)
      setDraft('')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="message-thread">
      <header className="thread-header">
        <button
          aria-label="Back to conversations"
          className="icon-button thread-back"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="thread-identity">
          <strong>{conversation.participant_name}</strong>
          {conversation.participant_handle && <small>@{conversation.participant_handle}</small>}
        </div>
        <PlatformBadge platform={conversation.platform} withLabel />
      </header>

      {thread?.ai_paused && (
        <div className="thread-notice">
          <span>
            <Bot size={15} />
            {`You are handling this chat. The AI takes over again ${
              thread.ai_pause_minutes ?? 30
            } minutes after your last reply.`}
          </span>
          <button className="link-button" onClick={onResumeAi} type="button">
            Hand back now
          </button>
        </div>
      )}

      <div className="thread-scroll" ref={scrollRef}>
        {loading && messages.length === 0 && (
          <p className="inline-status">
            <RefreshCw className="spin" size={16} />
            Loading messages
          </p>
        )}
        {messages.map((message) => (
          <div className={`bubble-row ${message.direction}`} key={message.id}>
            <div className={`bubble ${message.direction}`}>
              {message.text || <em>(no text)</em>}
              <time>{clockTime(message.created_time)}</time>
            </div>
          </div>
        ))}
      </div>

      {error && <p className="form-error thread-error">{error}</p>}

      <form className="composer" onSubmit={submit}>
        <textarea
          ref={composerRef}
          disabled={!canReply || sending}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends, Shift+Enter makes a new line.
            if (event.key === 'Enter' && !event.shiftKey) {
              submit(event)
            }
          }}
          placeholder={
            canReply
              ? 'Write a reply…'
              : 'Meta only allows replies within 24 hours of the buyer’s last message.'
          }
          rows={2}
          value={draft}
        />
        <button
          aria-label="Send reply"
          className="primary-button send-button"
          disabled={!canReply || sending || !draft.trim()}
          type="submit"
        >
          {sending ? <RefreshCw className="spin" size={18} /> : <Send size={18} />}
        </button>
      </form>
    </div>
  )
}
