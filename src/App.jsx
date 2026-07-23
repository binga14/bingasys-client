import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { apiRequest } from './api'
import { AppShell } from './components/AppShell'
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


function LoadingScreen() {
  return (
    <main className="loading-screen">
      <RefreshCw className="spin" size={28} />
      <span>Loading Bingasys</span>
    </main>
  )
}

export default App
