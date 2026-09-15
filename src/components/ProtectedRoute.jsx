import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { firebaseConfigError } from '../firebase'

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth()

  if (firebaseConfigError) {
    return <ConfigError />
  }

  if (loading) {
    return (
      <div className="centered-screen">
        <p>Loading…</p>
      </div>
    )
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  return children
}

export function ConfigError() {
  return (
    <div className="centered-screen">
      <div className="config-error">
        <h2>Firebase isn't configured</h2>
        <p>{firebaseConfigError}</p>
      </div>
    </div>
  )
}
