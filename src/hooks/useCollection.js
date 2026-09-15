import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * Subscribes in real time to every document in a Firestore collection.
 * Deliberately unordered at the query level (no `orderBy`) so documents
 * that are missing a particular field, such as `createdAt`, still show up.
 * Sorting is handled client-side in <DataTable>.
 */
export function useCollection(collectionName) {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const unsubscribe = onSnapshot(
      collection(db, collectionName),
      (snapshot) => {
        setDocs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [collectionName])

  return { docs, loading, error }
}
