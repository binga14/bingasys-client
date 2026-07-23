import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  AtSign,
  Check,
  Circle,
  ExternalLink,
  Link,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Store,
} from 'lucide-react'
import { apiRequest } from '../api'
import { TextField } from './TextField'

export function AccountSettings({ loading, meta, onSaved, shopify, status, token }) {
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Account settings</p>
          <h1>Connect the systems Bingasys needs to sell for you.</h1>
        </div>
        <StatusRail status={status} loading={loading} />
      </div>

      <section className="integration-grid">
        <IntegrationForm
          description="Allow Bingasys Core to read products, inventory, and order data."
          icon={<ShoppingBag size={22} />}
          loading={loading}
          saved={shopify}
          token={token}
          title="Shopify store"
        />
        <MetaIntegrationPanel
          description="Enable Messenger and Instagram webhook verification and replies."
          icon={<MessageCircle size={22} />}
          loading={loading}
          onSaved={onSaved}
          saved={meta}
          token={token}
          title="Meta accounts"
        />
      </section>
    </>
  )
}

function StatusRail({ status, loading }) {
  const steps = [
    ['Account', true],
    ['Shopify', status?.shopify_connected],
    ['Meta', status?.meta_connected],
  ]

  return (
    <div className="status-rail" aria-label="Onboarding status">
      {steps.map(([label, complete]) => (
        <span className={complete ? 'complete' : ''} key={label}>
          {loading ? (
            <RefreshCw className="spin" size={16} />
          ) : complete ? (
            <Check size={16} />
          ) : (
            <Circle size={16} />
          )}
          {label}
        </span>
      ))}
    </div>
  )
}

function IntegrationForm({ description, icon, loading, saved, token, title }) {
  const [values, setValues] = useState(initialValues())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const connected = Boolean(saved?.connected)

  const update = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    const validationError = validateShopifyStore(values.store_domain)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)

    try {
      const response = await apiRequest('/api/integrations/shopify/oauth/start', {
        method: 'POST',
        token,
        body: { store_domain: values.store_domain },
      })
      window.location.assign(response.authorization_url)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="integration-panel">
      <div className="panel-heading">
        <span className="panel-icon">{icon}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className={connected ? 'connection-state connected' : 'connection-state'}>
        <span>{connected ? 'Connected' : loading ? 'Checking' : 'Not connected'}</span>
        {connected && <small>OAuth access enabled</small>}
      </div>

      {saved?.store_domain && (
        <p className="saved-value">
          <Store size={16} />
          {saved.store_domain}
        </p>
      )}

      <form className="integration-form" onSubmit={submit}>
        <TextField
          label="Shopify .myshopify.com store"
          onChange={(value) => update('store_domain', value)}
          placeholder="youvfashion.myshopify.com"
          value={values.store_domain}
        />

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" disabled={saving} type="submit">
          {saving ? <RefreshCw className="spin" size={18} /> : <ExternalLink size={18} />}
          {connected ? 'Reconnect Shopify' : 'Connect Shopify'}
        </button>
      </form>
    </article>
  )
}

function MetaIntegrationPanel({ description, icon, loading, onSaved, saved, token, title }) {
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
    <article className="integration-panel">
      <div className="panel-heading">
        <span className="panel-icon">{icon}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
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
            <p>Instagram DMs connect automatically when the Page has a linked professional account.</p>
          </div>

          {pagesLoading && (
            <p className="inline-status">
              <RefreshCw className="spin" size={16} />
              Loading Pages
            </p>
          )}

          {!pagesLoading && pages.length === 0 && (
            <p className="form-error">No manageable Facebook Pages were found for this Meta account.</p>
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
              {savingPageId === page.id ? (
                <RefreshCw className="spin" size={18} />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          ))}
        </div>
      )}

      {facebookConnected && !instagramConnected && (
        <p className="form-error">
          Instagram is not connected to this Page. Link an Instagram Professional account in
          Meta Business Suite to enable Instagram DM replies.
        </p>
      )}

      {error && <p className="form-error">{error}</p>}

      <button
        className="primary-button"
        disabled={Boolean(savingPageId)}
        onClick={connectMeta}
        type="button"
      >
        {savingPageId === 'oauth' ? (
          <RefreshCw className="spin" size={18} />
        ) : (
          <ExternalLink size={18} />
        )}
        {saved?.oauth_authorized || facebookConnected ? 'Reconnect Meta' : 'Connect Meta'}
      </button>
    </article>
  )
}

function ChannelStatus({ connected, icon, label, value }) {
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

function initialValues() {
  return {
    store_domain: '',
  }
}

function validateShopifyStore(value) {
  const shop = value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '')

  if (!shop) {
    return 'Enter your Shopify store domain'
  }

  if (shop.includes('.') && !shop.endsWith('.myshopify.com')) {
    return 'Use your .myshopify.com store domain or store handle, not the storefront domain'
  }

  if (!/^[a-z0-9][a-z0-9-]*(\.myshopify\.com)?$/.test(shop)) {
    return 'Enter a valid Shopify store domain'
  }

  return ''
}
