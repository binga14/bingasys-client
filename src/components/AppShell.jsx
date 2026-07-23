import { useCallback, useEffect, useMemo, useState } from 'react'
import { Inbox as InboxIcon, LogOut, Settings, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../api'
import { readMetaOAuthResult, readShopifyOAuthResult } from '../oauthResult'
import { AccountSettings } from './AccountSettings'
import { Inbox } from './Inbox'

const SECTIONS = [
  { id: 'inbox', label: 'Inbox', Icon: InboxIcon },
  { id: 'settings', label: 'Account settings', Icon: Settings },
]

export function AppShell({ token, user, onLogout }) {
  const shopifyOauthResult = useMemo(() => readShopifyOAuthResult(), [])
  const metaOauthResult = useMemo(() => readMetaOAuthResult(), [])
  const returnedFromOauth = Boolean(
    shopifyOauthResult.connected ||
      shopifyOauthResult.error ||
      shopifyOauthResult.shop ||
      metaOauthResult.authorized ||
      metaOauthResult.error,
  )
  // null means "the user has not picked a section yet", so the landing section
  // can be derived from connection status instead of set from an effect.
  const [section, setSection] = useState(() => (returnedFromOauth ? 'settings' : null))
  const [shopify, setShopify] = useState(null)
  const [meta, setMeta] = useState(null)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const oauthError = shopifyOauthResult.error
  const metaOauthError = metaOauthResult.error
  // An empty inbox is a confusing first screen, so an unconnected workspace
  // opens on settings instead.
  const activeSection = section ?? (status?.meta_connected ? 'inbox' : 'settings')
  const notice =
    (shopifyOauthResult.connected &&
      `${shopifyOauthResult.shop || 'Shopify'} connected.`) ||
    (metaOauthResult.authorized &&
      'Meta authorized. Choose the Facebook Page Bingasys should connect.')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [shopifyData, metaData, statusData] = await Promise.all([
        apiRequest('/api/integrations/shopify', { token }),
        apiRequest('/api/integrations/meta', { token }),
        apiRequest('/api/onboarding/status', { token }),
      ])
      setShopify(shopifyData)
      setMeta(metaData)
      setStatus(statusData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  // Strip the OAuth flags from the address bar so a refresh does not re-show
  // the banner. Pure URL sync — the landing section is derived above.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (returnedFromOauth) {
      params.delete('shopify')
      params.delete('shopify_error')
      params.delete('shop')
      params.delete('meta')
      params.delete('meta_error')
      const query = params.toString()
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`
      window.history.replaceState(null, '', nextUrl)
    }
  }, [returnedFromOauth])

  return (
    <div className="app-layout">
      <nav className="sidebar" aria-label="Sections">
        <div className="brand-mark compact sidebar-brand">
          <ShieldCheck size={22} />
          <span>Bingasys</span>
        </div>

        <ul className="sidebar-nav">
          {SECTIONS.map(({ id, label, Icon }) => (
            <li key={id}>
              <button
                aria-current={activeSection === id}
                className={activeSection === id ? 'active' : ''}
                onClick={() => setSection(id)}
                type="button"
              >
                <Icon size={19} />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="sidebar-footer">
          <p className="sidebar-user" title={user.email}>
            {user.email}
          </p>
          <button className="secondary-button" onClick={onLogout} type="button">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <main className="workspace">
        {(error || oauthError || metaOauthError) && (
          <p className="banner-error">{error || oauthError || metaOauthError}</p>
        )}
        {notice && <p className="banner-success">{notice}</p>}

        {activeSection === 'inbox' ? (
          <Inbox
            instagramConnected={Boolean(meta?.instagram_connected)}
            metaConnected={Boolean(status?.meta_connected)}
            token={token}
          />
        ) : (
          <AccountSettings
            loading={loading}
            meta={meta}
            onSaved={refresh}
            shopify={shopify}
            status={status}
            token={token}
          />
        )}
      </main>
    </div>
  )
}
