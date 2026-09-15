// Fields we always want to see first, in this order, when present.
const PRIORITY_FIELDS = [
  'createdAt',
  'timestamp',
  'name',
  'email',
  'phone',
  'service',
  'description',
]

/** Union of every key across all docs, priority fields first, `id` last. */
export function getColumns(docs) {
  const keys = new Set()
  docs.forEach((doc) => {
    Object.keys(doc).forEach((key) => {
      if (key !== 'id') keys.add(key)
    })
  })

  const rest = [...keys]
    .filter((key) => !PRIORITY_FIELDS.includes(key))
    .sort((a, b) => a.localeCompare(b))

  const ordered = [
    ...PRIORITY_FIELDS.filter((key) => keys.has(key)),
    ...rest,
  ]

  return [...ordered, 'id']
}

function isFirestoreTimestamp(value) {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.seconds === 'number' &&
    typeof value.nanoseconds === 'number'
  )
}

/** dd/mm/yyyy, HH:mm — fixed format regardless of the viewer's browser locale. */
export function formatDate(date) {
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy}, ${hh}:${min}`
}

/** Turns a raw field value into a short, human-readable string for a table cell. */
export function formatCellValue(value) {
  if (value === null || value === undefined || value === '') return '—'

  if (isFirestoreTimestamp(value)) {
    return formatDate(new Date(value.seconds * 1000))
  }

  if (value instanceof Date) return formatDate(value)

  if (typeof value === 'boolean') return value ? 'Yes' : 'No'

  if (Array.isArray(value)) {
    return value.length ? value.map((v) => formatCellValue(v)).join(', ') : '—'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

/** Best-effort sortable primitive for a raw field value. */
export function toSortValue(value) {
  if (isFirestoreTimestamp(value)) return value.seconds
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value === null || value === undefined) return ''
  return String(value).toLowerCase()
}

/** Flattened, lowercased text used for the free-text search box. */
export function toSearchText(doc) {
  return Object.values(doc)
    .map((v) => formatCellValue(v))
    .join(' ')
    .toLowerCase()
}

export function humanizeFieldName(key) {
  if (key === 'id') return 'Document ID'
  const withSpaces = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1)
}
