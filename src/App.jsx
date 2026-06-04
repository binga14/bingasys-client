import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Circle,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Link,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react'
import { apiRequest } from './api'
import './App.css'

const TOKEN_KEY = 'bingasys_token'

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(token))
  const [authError, setAuthError] = useState('')
  const isResetRoute = window.location.pathname === '/reset-password'

  useEffect(() => {
    if (!token) {
      return
    }

    apiRequest('/api/auth/me', { token })
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setToken('')
      })
      .finally(() => setAuthLoading(false))
  }, [token])

  const onAuth = (payload) => {
    localStorage.setItem(TOKEN_KEY, payload.access_token)
    setToken(payload.access_token)
    setUser(payload.user)
    setAuthError('')
  }

  const onLogout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setUser(null)
  }

  if (isResetRoute) {
    return <ResetPassword />
  }

  if (authLoading) {
    return <LoadingScreen />
  }

  if (!token || !user) {
    return <AuthScreen onAuth={onAuth} error={authError} setError={setAuthError} />
  }

  return <Dashboard token={token} user={user} onLogout={onLogout} />
}

function AuthScreen({ onAuth, error, setError }) {
  const [mode, setMode] = useState('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  const title = mode === 'signup' ? 'Create your Bingasys account' : 'Welcome back'
  const action = mode === 'signup' ? 'Create account' : 'Sign in'

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setNotice('')

    try {
      if (mode === 'forgot') {
        const response = await apiRequest('/api/auth/forgot-password', {
          method: 'POST',
          body: { email },
        })
        setNotice(response.message)
        return
      }

      const response = await apiRequest(`/api/auth/${mode}`, {
        method: 'POST',
        body: { email, password },
      })
      onAuth(response)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-copy" aria-label="Bingasys overview">
        <div className="brand-mark">
          <ShieldCheck size={24} />
          <span>Bingasys</span>
        </div>
        <h1>Connect commerce, messages, and sales automation in one place.</h1>
        <p>
          Set up the store and account connections your sales assistant needs before
          it talks to buyers.
        </p>
        <div className="signal-row" aria-label="Required setup">
          <span>
            <Store size={18} />
            Shopify
          </span>
          <span>
            <MessageCircle size={18} />
            Meta
          </span>
          <span>
            <KeyRound size={18} />
            Secure login
          </span>
        </div>
      </section>

      <section className="auth-panel" aria-label={title}>
        <div className="mode-tabs" role="tablist" aria-label="Authentication mode">
          <button
            className={mode === 'signup' ? 'active' : ''}
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
              setNotice('')
            }}
          >
            <ShieldCheck size={18} />
            Sign up
          </button>
          <button
            className={mode === 'login' ? 'active' : ''}
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
              setNotice('')
            }}
          >
            <KeyRound size={18} />
            Login
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-heading">
            <h2>{mode === 'forgot' ? 'Reset your password' : title}</h2>
            <p>
              {mode === 'forgot'
                ? 'Enter your email and we will send a password reset link.'
                : 'Use email and password to access your Bingasys workspace.'}
            </p>
          </div>

          <label>
            Email
            <span className="field">
              <Mail size={18} />
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="owner@example.com"
                required
                type="email"
                value={email}
              />
            </span>
          </label>

          {mode !== 'forgot' && (
            <label>
              Password
              <span className="field">
                <KeyRound size={18} />
                <input
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="icon-button"
                  onClick={() => setShowPassword((value) => !value)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
          )}

          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-success">{notice}</p>}

          <button className="primary-button" disabled={loading} type="submit">
            {loading ? <RefreshCw className="spin" size={18} /> : <ArrowRight size={18} />}
            {mode === 'forgot' ? 'Send reset link' : action}
          </button>

          <button
            className="text-button"
            type="button"
            onClick={() => {
              setMode(mode === 'forgot' ? 'login' : 'forgot')
              setError('')
              setNotice('')
            }}
          >
            {mode === 'forgot' ? 'Back to login' : 'Forgot password?'}
          </button>
        </form>
      </section>
    </main>
  )
}

function ResetPassword() {
  const token = useMemo(() => new URLSearchParams(window.location.search).get('token'), [])
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      })
      setMessage(response.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page compact-auth">
      <section className="auth-panel reset-panel" aria-label="Reset password">
        <div className="brand-mark">
          <ShieldCheck size={24} />
          <span>Bingasys</span>
        </div>
        <form onSubmit={submit}>
          <div className="form-heading">
            <h2>Set a new password</h2>
            <p>Choose a fresh password for your Bingasys account.</p>
          </div>
          <label>
            New password
            <span className="field">
              <KeyRound size={18} />
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </span>
          </label>
          {!token && <p className="form-error">Missing reset token.</p>}
          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}
          <button className="primary-button" disabled={loading || !token} type="submit">
            {loading ? <RefreshCw className="spin" size={18} /> : <Check size={18} />}
            Update password
          </button>
          <a className="text-link" href="/">
            Back to login
          </a>
        </form>
      </section>
    </main>
  )
}

function Dashboard({ token, user, onLogout }) {
  const [shopify, setShopify] = useState(null)
  const [meta, setMeta] = useState(null)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const shopifyOauthResult = useMemo(() => readShopifyOAuthResult(), [])
  const oauthError = shopifyOauthResult.error
  const notice =
    shopifyOauthResult.connected && `${shopifyOauthResult.shop || 'Shopify'} connected.`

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (shopifyOauthResult.connected || shopifyOauthResult.error || shopifyOauthResult.shop) {
      params.delete('shopify')
      params.delete('shopify_error')
      params.delete('shop')
      const query = params.toString()
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`
      window.history.replaceState(null, '', nextUrl)
    }
  }, [shopifyOauthResult])

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <div className="brand-mark compact">
            <ShieldCheck size={22} />
            <span>Bingasys</span>
          </div>
          <p>{user.email}</p>
        </div>
        <button className="secondary-button" type="button" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </header>

      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Workspace setup</p>
          <h1>Connect the systems Bingasys needs to sell for you.</h1>
        </div>
        <StatusRail status={status} loading={loading} />
      </section>

      {(error || oauthError) && <p className="banner-error">{error || oauthError}</p>}
      {notice && <p className="banner-success">{notice}</p>}

      <section className="integration-grid">
        <IntegrationForm
          description="Allow Bingasys Core to read products, inventory, and order data."
          icon={<ShoppingBag size={22} />}
          loading={loading}
          onSaved={refresh}
          saved={shopify}
          token={token}
          type="shopify"
          title="Shopify store"
        />
        <IntegrationForm
          description="Enable Messenger and Instagram webhook verification and replies."
          icon={<MessageCircle size={22} />}
          loading={loading}
          onSaved={refresh}
          saved={meta}
          token={token}
          type="meta"
          title="Meta accounts"
        />
      </section>
    </main>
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

function IntegrationForm({ description, icon, loading, onSaved, saved, token, type, title }) {
  const [values, setValues] = useState(initialValues(type))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const connected = Boolean(saved?.connected)

  const update = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (type === 'shopify') {
      const validationError = validateShopifyStore(values.store_domain)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    setSaving(true)

    try {
      if (type === 'shopify') {
        const response = await apiRequest('/api/integrations/shopify/oauth/start', {
          method: 'POST',
          token,
          body: { store_domain: values.store_domain },
        })
        window.location.assign(response.authorization_url)
        return
      }

      await apiRequest(`/api/integrations/${type}`, {
        method: 'PUT',
        token,
        body: values,
      })
      setMessage(`${title} connected.`)
      setValues(initialValues(type))
      onSaved()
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
        {type === 'shopify' && connected && <small>OAuth access enabled</small>}
        {type !== 'shopify' && connected && saved?.access_token_last4 && (
          <small>Token ends in {saved.access_token_last4}</small>
        )}
      </div>

      {type === 'shopify' && saved?.store_domain && (
        <p className="saved-value">
          <Store size={16} />
          {saved.store_domain}
        </p>
      )}
      {type === 'meta' && saved?.page_id && (
        <p className="saved-value">
          <Link size={16} />
          Page {saved.page_id}
        </p>
      )}

      <form className="integration-form" onSubmit={submit}>
        {type === 'shopify' ? (
          <>
            <TextField
              label="Shopify .myshopify.com store"
              onChange={(value) => update('store_domain', value)}
              placeholder="youvfashion.myshopify.com"
              value={values.store_domain}
            />
          </>
        ) : (
          <>
            <TextField
              label="Meta page ID"
              onChange={(value) => update('page_id', value)}
              placeholder="123456789"
              value={values.page_id}
            />
            <TextField
              label="Meta access token"
              onChange={(value) => update('access_token', value)}
              placeholder="EAAB..."
              type="password"
              value={values.access_token}
            />
            <TextField
              label="Instagram business account ID"
              onChange={(value) => update('instagram_business_account_id', value)}
              placeholder="Optional"
              required={false}
              value={values.instagram_business_account_id}
            />
            <TextField
              label="Webhook verify token"
              onChange={(value) => update('webhook_verify_token', value)}
              placeholder="Create a shared verify token"
              value={values.webhook_verify_token}
            />
          </>
        )}

        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}

        <button className="primary-button" disabled={saving} type="submit">
          {saving ? (
            <RefreshCw className="spin" size={18} />
          ) : type === 'shopify' ? (
            <ExternalLink size={18} />
          ) : (
            <Check size={18} />
          )}
          {type === 'shopify'
            ? connected
              ? 'Reconnect Shopify'
              : 'Connect Shopify'
            : 'Save connection'}
        </button>
      </form>
    </article>
  )
}

function TextField({ label, onChange, placeholder, required = true, type = 'text', value }) {
  return (
    <label>
      {label}
      <span className="field">
        <input
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          type={type}
          value={value}
        />
      </span>
    </label>
  )
}

function LoadingScreen() {
  return (
    <main className="loading-screen">
      <RefreshCw className="spin" size={28} />
      <span>Loading Bingasys</span>
    </main>
  )
}

function initialValues(type) {
  if (type === 'shopify') {
    return {
      store_domain: '',
    }
  }

  return {
    page_id: '',
    access_token: '',
    instagram_business_account_id: '',
    webhook_verify_token: '',
  }
}

function readShopifyOAuthResult() {
  const params = new URLSearchParams(window.location.search)
  return {
    connected: params.get('shopify') === 'connected',
    error: params.get('shopify_error') || '',
    shop: params.get('shop') || '',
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

export default App
