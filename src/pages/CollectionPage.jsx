import { useCollection } from '../hooks/useCollection'
import DataTable from '../components/DataTable'

// `detailExtra(doc)`, if given, adds something of the page's own to a
// record's details window (Tutor Contacts' access button, for one).
export default function CollectionPage({ title, collectionName, detailExtra }) {
  const { docs, loading, error } = useCollection(collectionName)

  return (
    <div className="page">
      <header className="page-header">
        <h1>{title}</h1>
        <span className="live-badge">
          <span className="live-dot" aria-hidden="true" />
          Live
        </span>
      </header>

      {loading && <p className="loading-state">Loading…</p>}

      {error && (
        <p className="error-state">
          Couldn't load this collection: {error.message}
          {error.code === 'permission-denied' && (
            <>
              {' '}
              Check that your Firestore security rules allow reads for signed-in
              users on <code>{collectionName}</code>.
            </>
          )}
        </p>
      )}

      {!loading && !error && <DataTable docs={docs} detailExtra={detailExtra} />}
    </div>
  )
}
