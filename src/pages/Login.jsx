import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ConfigError } from '../components/ProtectedRoute'
import { firebaseConfigError } from '../firebase'
import { phoneToPseudoEmail } from '../utils/phone'
import ThemeToggle from '../components/ThemeToggle'

export default function Login() {
  const { currentUser, login } = useAuth()
  const location = useLocation()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (firebaseConfigError) {
    return <ConfigError />
  }

  if (currentUser) {
    const redirectTo = location.state?.from?.pathname ?? '/'
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(phoneToPseudoEmail(phone), password)
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="centered-screen">
      <ThemeToggle className="login-theme-toggle" iconOnly />
      <form className="login-card" onSubmit={handleSubmit}>
        <img src="/logo-cq.svg" alt="" className="login-mark" />
        <h1>CQ Dashboard</h1>
        <p className="login-subtitle">Sign in to view submissions and leads</p>

        <label htmlFor="phone">Phone number</label>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="form-error">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function friendlyAuthError(err) {
  switch (err.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect phone number or password.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/invalid-email':
      // Firebase reports this when the phone number normalizes to an
      // unusable internal identifier (e.g. left blank of non-digits).
      return 'Enter a valid phone number.'
    default:
      return 'Something went wrong signing in. Please try again.'
  }
}
