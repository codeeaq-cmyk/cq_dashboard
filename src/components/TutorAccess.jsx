import { useEffect, useState } from 'react'
import { auth } from '../firebase'

// A Ceeq AI tutor student's free time, shown and changed from their "time is
// up" contact form (Tutor Contacts). The tutor is a separate Firebase project
// (codeeaq-ai-tutor); its tutorAccess function checks that the caller is a
// dashboard user by reading this contact form with their sign-in, then changes
// the student's time. For trying it locally against the tutor's emulators,
// set VITE_TUTOR_ACCESS_URL in .env.local.
const ACCESS_URL =
  import.meta.env.VITE_TUTOR_ACCESS_URL ||
  'https://asia-south1-codeeaq-ai-tutor.cloudfunctions.net/tutorAccess'

async function callAccess(contactId, action) {
  const user = auth?.currentUser
  if (!user) throw new Error('Please sign in again.')
  const token = await user.getIdToken()
  let res
  try {
    res = await fetch(ACCESS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contactId, action }),
    })
  } catch {
    throw new Error("Couldn't reach the tutor. Check your connection and try again.")
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `The tutor answered with an error (${res.status}).`)
  return body
}

const minutes = (ms) => Math.round(ms / 60000)

function describe(status) {
  if (status.unlimited) return `Unlimited access. ${minutes(status.usedMs)} minutes used so far.`
  if (status.leftMs <= 0) return `Their ${minutes(status.allowedMs)} minutes are used up.`
  return `${minutes(status.usedMs)} of ${minutes(status.allowedMs)} minutes used, ${minutes(status.leftMs)} left.`
}

export default function TutorAccess({ contactId }) {
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  // Asked once a form is opened, and again on "Try again".
  useEffect(() => {
    let live = true
    callAccess(contactId, 'status')
      .then((s) => live && setStatus(s))
      .catch((e) => live && setError(e.message))
      .finally(() => live && setBusy(false))
    return () => {
      live = false
    }
  }, [contactId, attempt])

  async function change(action) {
    setBusy(true)
    setError('')
    try {
      setStatus(await callAccess(contactId, action))
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="access-panel" aria-live="polite">
      <h4>Tutor access</h4>
      {status ? (
        <p className={`access-state${status.unlimited ? ' is-unlimited' : ''}`}>{describe(status)}</p>
      ) : (
        <p className="access-state">{busy ? 'Checking their free time…' : 'Their free time could not be checked.'}</p>
      )}
      {status && !status.unlimited && (
        <button
          type="button"
          className="modal-action-btn access-grant"
          onClick={() => change('grant')}
          disabled={busy}
        >
          {busy ? 'Working…' : 'Give unlimited access'}
        </button>
      )}
      {status?.unlimited && (
        <button
          type="button"
          className="modal-action-btn access-revoke"
          onClick={() => change('revoke')}
          disabled={busy}
        >
          {busy ? 'Working…' : 'Take unlimited access away'}
        </button>
      )}
      {!status && !busy && (
        <button
          type="button"
          className="modal-action-btn access-revoke"
          onClick={() => {
            setBusy(true)
            setError('')
            setAttempt((n) => n + 1)
          }}
        >
          Try again
        </button>
      )}
      {error && <p className="access-error">{error}</p>}
    </section>
  )
}
