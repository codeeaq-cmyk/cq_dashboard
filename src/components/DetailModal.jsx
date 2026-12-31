import { formatCellValue, humanizeFieldName } from '../utils/format'
import { getCallHref, getWhatsAppHref, looksLikePhone } from '../utils/phone'
import { IconMessageCircle, IconPhoneCall } from './icons'

export default function DetailModal({ doc, onClose, extra }) {
  const entries = Object.entries(doc).filter(([key]) => key !== 'id')

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Document details</h3>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <code className="doc-id modal-doc-id">{doc.id}</code>

        {looksLikePhone(doc.phone) && (
          <div className="modal-actions">
            <a
              className="modal-action-btn modal-action-call"
              href={getCallHref(doc.phone)}
            >
              <IconPhoneCall size={16} />
              <span>Call</span>
            </a>
            <a
              className="modal-action-btn modal-action-whatsapp"
              href={getWhatsAppHref(doc.phone)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconMessageCircle size={16} />
              <span>WhatsApp</span>
            </a>
          </div>
        )}

        {extra}

        <dl className="detail-list">
          {entries.map(([key, value]) => (
            <div className="detail-row" key={key}>
              <dt>{humanizeFieldName(key)}</dt>
              <dd>{formatCellValue(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
