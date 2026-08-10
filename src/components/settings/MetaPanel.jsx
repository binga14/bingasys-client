import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, AtSign, ExternalLink, Link, MessageCircle } from 'lucide-react'
import { apiRequest } from '../../api'
import { Banner, Button, Card, CardIcon, InlineStatus, Spinner } from '../ui'
import { ChannelStatus } from './ChannelStatus'

export function MetaPanel({ loading, onSaved, saved, token }) {
  const [pages, setPages] = useState([])
  const [pagesLoading, setPagesLoading] = useState(false)
  const [savingPageId, setSavingPageId] = useState('')
  const [error, setError] = useState('')

  const facebookConnected = Boolean(saved?.facebook_connected)
  const instagramConnected = Boolean(saved?.instagram_connected)
  const canChoosePage = Boolean(saved?.oauth_authorized && !facebookConnected)

  const loadPages = useCallback(async () => {
    if (!canChoosePage) {
      return
    }

    setPagesLoading(true)
    setError('')
    try {
      const response = await apiRequest('/api/integrations/meta/pages', { token })
      setPages(response.pages || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setPagesLoading(false)
    }
  }, [canChoosePage, token])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPages()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadPages])

  const connectMeta = async () => {
    setError('')
    setSavingPageId('oauth')
    try {
      const response = await apiRequest('/api/integrations/meta/oauth/start', {
        method: 'POST',
        token,
      })
      window.location.assign(response.authorization_url)
    } catch (err) {
      setError(err.message)
      setSavingPageId('')
    }
  }

  const selectPage = async (pageId) => {
    setError('')
    setSavingPageId(pageId)
    try {
      await apiRequest('/api/integrations/meta/pages/select', {
        method: 'POST',
        token,
        body: { page_id: pageId },
      })
      setPages([])
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingPageId('')
    }
  }

  return (
    <Card as="article" className="integration-panel">
      <div className="panel-heading">
        <CardIcon>
          <MessageCircle size={22} />
        </CardIcon>
        <div>
          <h2>Meta accounts</h2>
          <p>Enable Messenger and Instagram webhook verification and replies.</p>
        </div>
      </div>

      <div className={facebookConnected ? 'connection-state connected' : 'connection-state'}>
        <span>
          {facebookConnected
            ? 'Connected'
            : saved?.oauth_authorized
              ? 'Meta authorized'
              : loading
                ? 'Checking'
                : 'Not connected'}
        </span>
        {facebookConnected && saved?.access_token_last4 && (
          <small>Token ends in {saved.access_token_last4}</small>
        )}
      </div>

      <div className="channel-list" aria-label="Connected Meta accounts">
        <ChannelStatus
          connected={facebookConnected}
          icon={<MessageCircle size={18} />}
          label="Facebook Messenger"
          value={saved?.page_name || (saved?.page_id ? `Page ${saved.page_id}` : '')}
        />
        <ChannelStatus
          connected={instagramConnected}
          icon={<AtSign size={18} />}
          label="Instagram DM"
          value={
            saved?.instagram_username ||
            (saved?.instagram_business_account_id
              ? `Account ${saved.instagram_business_account_id}`
              : 'No linked Instagram Professional account')
          }
        />
      </div>

      {saved?.webhook_callback_url && (
        <p className="saved-value muted-value">
          <Link size={16} />
          Webhook: {saved.webhook_callback_url}
        </p>
      )}

      {canChoosePage && (
        <div className="page-picker">
          <div className="form-heading">
            <h3>Select Facebook Page</h3>
            <p>
              Instagram DMs connect automatically when the Page has a linked professional
              account.
            </p>
          </div>

          {pagesLoading && <InlineStatus>Loading Pages</InlineStatus>}

          {!pagesLoading && pages.length === 0 && (
            <Banner inline tone="error">
              No manageable Facebook Pages were found for this Meta account.
            </Banner>
          )}

          {pages.map((page) => (
            <button
              className="page-option"
              disabled={Boolean(savingPageId)}
              key={page.id}
              onClick={() => selectPage(page.id)}
              type="button"
            >
              <span>
                <strong>{page.name}</strong>
                <small>
                  {page.instagram_username
                    ? `Instagram: @${page.instagram_username}`
                    : 'Instagram not linked'}
                </small>
              </span>
              {savingPageId === page.id ? <Spinner /> : <ArrowRight size={18} />}
            </button>
          ))}
        </div>
      )}

      {facebookConnected && !instagramConnected && (
        <Banner inline tone="warning">
          Instagram is not connected to this Page. Link an Instagram Professional account in
          Meta Business Suite to enable Instagram DM replies.
        </Banner>
      )}

      {error && (
        <Banner inline tone="error">
          {error}
        </Banner>
      )}

      <Button disabled={Boolean(savingPageId)} onClick={connectMeta}>
        {savingPageId === 'oauth' ? <Spinner /> : <ExternalLink size={18} />}
        {saved?.oauth_authorized || facebookConnected ? 'Reconnect Meta' : 'Connect Meta'}
      </Button>
    </Card>
  )
}
