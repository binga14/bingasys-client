import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { apiRequest } from './api'
import { AppShell } from './components/AppShell'
import { Banner, BrandMark, Button, Field, IconButton, Spinner } from './components/ui'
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

  return <AppShell token={token} user={user} onLogout={onLogout} />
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

  const switchMode = (next) => {
    setMode(next)
    setError('')
    setNotice('')
  }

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
        <BrandMark withWordmark />
        <h1>
          Connect commerce, messages, and{' '}
          <span className="text-grad">sales automation</span> in one place.
        </h1>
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
            onClick={() => switchMode('signup')}
          >
            <ShieldCheck size={17} />
            Sign up
          </button>
          <button
            className={mode === 'login' ? 'active' : ''}
            type="button"
            onClick={() => switchMode('login')}
          >
            <KeyRound size={17} />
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

          <Field
            autoComplete="email"
            icon={<Mail size={18} />}
            label="Email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="owner@example.com"
            required
            type="email"
            value={email}
          />

          {mode !== 'forgot' && (
            <Field
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              icon={<KeyRound size={18} />}
              label="Password"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              required
              trailing={
                <IconButton
                  label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </IconButton>
              }
              type={showPassword ? 'text' : 'password'}
              value={password}
            />
          )}

          {error && (
            <Banner inline tone="error">
              {error}
            </Banner>
          )}
          {notice && (
            <Banner inline tone="success">
              {notice}
            </Banner>
          )}

          <Button block disabled={loading} type="submit">
            {loading ? <Spinner /> : <ArrowRight size={18} />}
            {mode === 'forgot' ? 'Send reset link' : action}
          </Button>

          <Button
            variant="text"
            onClick={() => switchMode(mode === 'forgot' ? 'login' : 'forgot')}
          >
            {mode === 'forgot' ? 'Back to login' : 'Forgot password?'}
          </Button>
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
        <BrandMark withWordmark />
        <form onSubmit={submit}>
          <div className="form-heading">
            <h2>Set a new password</h2>
            <p>Choose a fresh password for your Bingasys account.</p>
          </div>

          <Field
            autoComplete="new-password"
            icon={<KeyRound size={18} />}
            label="New password"
            minLength={8}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />

          {!token && (
            <Banner inline tone="error">
              Missing reset token.
            </Banner>
          )}
          {error && (
            <Banner inline tone="error">
              {error}
            </Banner>
          )}
          {message && (
            <Banner inline tone="success">
              {message}
            </Banner>
          )}

          <Button block disabled={loading || !token} type="submit">
            {loading ? <Spinner /> : <Check size={18} />}
            Update password
          </Button>

          <a className="btn btn-text" href="/">
            Back to login
          </a>
        </form>
      </section>
    </main>
  )
}

function LoadingScreen() {
  return (
    <main className="loading-screen">
      <Spinner size={28} />
      <span>Loading Bingasys</span>
    </main>
  )
}

export default App
