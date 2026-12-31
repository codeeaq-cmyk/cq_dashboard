import { useEffect, useMemo, useState } from 'react'
import {
  formatCellValue,
  getColumns,
  humanizeFieldName,
  toSearchText,
  toSortValue,
} from '../utils/format'
import { getCallHref, getWhatsAppHref, looksLikePhone } from '../utils/phone'
import DetailModal from './DetailModal'
import {
  IconChevronLeft,
  IconChevronRight,
  IconMessageCircle,
  IconPhoneCall,
  IconSearch,
} from './icons'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]
const DEFAULT_PAGE_SIZE = 20

export default function DataTable({ docs, detailExtra }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ field: null, direction: 'desc' })
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const columns = useMemo(() => getColumns(docs), [docs])
  const showActions = useMemo(() => docs.some((d) => looksLikePhone(d.phone)), [docs])

  // Once we know which columns exist, default to sorting by a date-like
  // field (newest first) if one is present. Only fires once, so it never
  // overrides a sort the user picked by clicking a column header.
  useEffect(() => {
    if (sort.field === null && columns.length > 0) {
      const preferred = ['createdAt', 'timestamp', 'updatedAt'].find((f) =>
        columns.includes(f)
      )
      if (preferred) setSort({ field: preferred, direction: 'desc' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns])

  // Jump back to page 1 whenever the search term or sort changes — staying
  // on, say, page 4 of a brand new search would just show an empty table.
  useEffect(() => {
    setPage(1)
  }, [search, sort])

  const filtered = useMemo(() => {
    if (!search.trim()) return docs
    const needle = search.trim().toLowerCase()
    return docs.filter((doc) => toSearchText(doc).includes(needle))
  }, [docs, search])

  const sorted = useMemo(() => {
    if (!sort.field) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = toSortValue(a[sort.field])
      const bv = toSortValue(b[sort.field])
      if (av < bv) return sort.direction === 'asc' ? -1 : 1
      if (av > bv) return sort.direction === 'asc' ? 1 : -1
      return 0
    })
    return copy
  }, [filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const clampedPage = Math.min(page, totalPages)
  const pageStart = (clampedPage - 1) * pageSize
  const paged = useMemo(
    () => sorted.slice(pageStart, pageStart + pageSize),
    [sorted, pageStart, pageSize]
  )

  function toggleSort(field) {
    setSort((prev) => {
      if (prev.field !== field) return { field, direction: 'desc' }
      return { field, direction: prev.direction === 'desc' ? 'asc' : 'desc' }
    })
  }

  if (docs.length === 0) {
    return <p className="empty-state">No documents in this collection yet.</p>
  }

  return (
    <div className="data-table-wrap">
      <div className="table-toolbar">
        <div className="search-wrap">
          <IconSearch className="search-icon" size={16} />
          <input
            type="search"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>
        <span className="record-count">
          {sorted.length} of {docs.length} record{docs.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {showActions && <th className="actions-th">Actions</th>}
              {columns.map((col) => (
                <th key={col} onClick={() => toggleSort(col)}>
                  <span className="th-label">
                    {humanizeFieldName(col)}
                    {sort.field === col && (
                      <span className="sort-arrow">
                        {sort.direction === 'asc' ? ' ▲' : ' ▼'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((doc) => (
              <tr key={doc.id} onClick={() => setSelected(doc)}>
                {showActions && (
                  <td
                    className="actions-cell"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {looksLikePhone(doc.phone) ? (
                      <div className="row-actions">
                        <a
                          className="action-btn action-call"
                          href={getCallHref(doc.phone)}
                          aria-label={`Call ${doc.phone}`}
                          title={`Call ${doc.phone}`}
                        >
                          <IconPhoneCall size={14} />
                        </a>
                        <a
                          className="action-btn action-whatsapp"
                          href={getWhatsAppHref(doc.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp ${doc.phone}`}
                          title={`WhatsApp ${doc.phone}`}
                        >
                          <IconMessageCircle size={14} />
                        </a>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col} title={formatCellValue(doc[col])}>
                    {col === 'id' ? (
                      <code className="doc-id">{doc.id}</code>
                    ) : (
                      formatCellValue(doc[col])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <div className="page-size-select">
          <label htmlFor="pageSize">Rows per page</label>
          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="pagination-controls">
          <span className="pagination-range">
            {sorted.length === 0
              ? '0 of 0'
              : `${pageStart + 1}–${Math.min(pageStart + pageSize, sorted.length)} of ${sorted.length}`}
          </span>
          <button
            type="button"
            className="icon-button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={clampedPage <= 1}
            aria-label="Previous page"
          >
            <IconChevronLeft size={16} />
          </button>
          <span className="pagination-page">
            Page {clampedPage} of {totalPages}
          </span>
          <button
            type="button"
            className="icon-button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={clampedPage >= totalPages}
            aria-label="Next page"
          >
            <IconChevronRight size={16} />
          </button>
        </div>
      </div>

      {selected && (
        <DetailModal
          doc={selected}
          onClose={() => setSelected(null)}
          extra={detailExtra?.(selected)}
        />
      )}
    </div>
  )
}
