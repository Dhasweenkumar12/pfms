// src/components/transactions/TransactionCard.jsx
import { Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { CATEGORY_COLORS } from '../../utils/constants'

function TransactionCard({ transaction, onEdit, onDelete }) {
  const isIncome  = transaction.type === 'income'
  const catColor  = CATEGORY_COLORS[transaction.category] || '#9CA3AF'

  return (
    <div style={styles.card}>
      {/* Left: color dot + category badge */}
      <div style={styles.left}>
        <div style={{ ...styles.dot, background: catColor }} />
        <div>
          <div style={styles.category}>
            {transaction.category}
          </div>
          <div style={styles.meta}>
            {formatDate(transaction.date)}
            {transaction.accounts?.name && (
              <span style={styles.accountBadge}>
                {transaction.accounts.name}
              </span>
            )}
          </div>
          {transaction.description && (
            <div style={styles.description}>{transaction.description}</div>
          )}
        </div>
      </div>

      {/* Right: amount + action buttons */}
      <div style={styles.right}>
        <span style={{
          ...styles.amount,
          color: isIncome ? '#059669' : '#DC2626'
        }}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
        </span>

        <div style={styles.actions}>
          <button
            style={styles.iconBtn}
            onClick={() => onEdit(transaction)}
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            style={{ ...styles.iconBtn, ...styles.deleteBtn }}
            onClick={() => onDelete(transaction)}
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: '#FFFFFF', borderRadius: '14px',
    padding: '16px 20px', gap: '12px',
    border: '1px solid #F1F5F9',
    transition: 'box-shadow 0.2s',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
  },
  left:    { display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 },
  dot:     { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  category:{ fontSize: '15px', fontWeight: '600', color: '#111827' },
  meta: {
    display: 'flex', alignItems: 'center', gap: '8px',
    fontSize: '12px', color: '#9CA3AF', marginTop: '3px'
  },
  accountBadge: {
    background: '#EEF2FF', color: '#6366F1', borderRadius: '6px',
    padding: '1px 6px', fontSize: '11px', fontWeight: '500'
  },
  description: {
    fontSize: '12px', color: '#6B7280', marginTop: '3px',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    maxWidth: '240px'
  },
  right:   { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' },
  amount:  { fontSize: '16px', fontWeight: '700', whiteSpace: 'nowrap' },
  actions: { display: 'flex', gap: '6px' },
  iconBtn: {
    background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: '8px',
    padding: '6px', cursor: 'pointer', color: '#6B7280',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.15s'
  },
  deleteBtn: { color: '#EF4444' }
}

export default TransactionCard