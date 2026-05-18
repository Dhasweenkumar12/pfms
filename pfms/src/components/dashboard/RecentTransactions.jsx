// src/components/dashboard/RecentTransactions.jsx
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { CATEGORY_COLORS } from '../../utils/constants'

function RecentTransactions({ transactions = [] }) {
  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <h3 style={styles.title}>Recent Transactions</h3>
        <Link to="/transactions" style={styles.viewAll}>
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {/* List */}
      {transactions.length === 0 ? (
        <p style={styles.empty}>No transactions yet. Add your first one!</p>
      ) : (
        <div style={styles.list}>
          {transactions.map(tx => (
            <div key={tx.id} style={styles.row}>
              {/* Category dot + name */}
              <div style={styles.left}>
                <div style={{
                  ...styles.dot,
                  background: CATEGORY_COLORS[tx.category] || '#9CA3AF'
                }} />
                <div>
                  <p style={styles.category}>{tx.category}</p>
                  <p style={styles.date}>{formatDate(tx.date)}</p>
                </div>
              </div>
              {/* Amount */}
              <span style={{
                ...styles.amount,
                color: tx.type === 'income' ? '#059669' : '#DC2626'
              }}>
                {tx.type === 'income' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  card:     { background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' },
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  title:    { fontSize: '17px', fontWeight: '700', color: '#111827' },
  viewAll:  { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#6366F1', fontWeight: '500' },
  list:     { display: 'flex', flexDirection: 'column', gap: '2px' },
  row: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 8px', borderRadius: '10px'
  },
  left:     { display: 'flex', alignItems: 'center', gap: '12px' },
  dot:      { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  category: { fontSize: '14px', fontWeight: '600', color: '#111827' },
  date:     { fontSize: '12px', color: '#9CA3AF', marginTop: '2px' },
  amount:   { fontSize: '15px', fontWeight: '700' },
  empty:    { color: '#9CA3AF', fontSize: '14px', textAlign: 'center', padding: '32px 0' }
}

export default RecentTransactions