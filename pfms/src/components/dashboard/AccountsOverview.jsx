// src/components/dashboard/AccountsOverview.jsx
import { Wallet, Building2, Smartphone } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

// Icon per account type
const ACCOUNT_ICONS = {
  cash:  { icon: Wallet,      color: '#F59E0B', bg: '#FEF3C7' },
  bank:  { icon: Building2,   color: '#3B82F6', bg: '#EFF6FF' },
  upi:   { icon: Smartphone,  color: '#8B5CF6', bg: '#F5F3FF' }
}

function AccountsOverview({ accounts = [] }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Accounts</h3>

      {accounts.length === 0 ? (
        <p style={styles.empty}>No accounts added yet.</p>
      ) : (
        <div style={styles.list}>
          {accounts.map(acc => {
            const config = ACCOUNT_ICONS[acc.type] || ACCOUNT_ICONS.cash
            const Icon   = config.icon

            return (
              <div key={acc.id} style={styles.row}>
                <div style={{ ...styles.iconBox, background: config.bg }}>
                  <Icon size={18} color={config.color} />
                </div>
                <div style={styles.info}>
                  <p style={styles.name}>{acc.name}</p>
                  <p style={styles.type}>{acc.type.toUpperCase()}</p>
                </div>
                <p style={{
                  ...styles.balance,
                  color: acc.balance >= 0 ? '#059669' : '#DC2626'
                }}>
                  {formatCurrency(acc.balance || 0)}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const styles = {
  card:    { background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' },
  title:   { fontSize: '17px', fontWeight: '700', color: '#111827', marginBottom: '20px' },
  list:    { display: 'flex', flexDirection: 'column', gap: '12px' },
  row:     { display: 'flex', alignItems: 'center', gap: '14px' },
  iconBox: { width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  info:    { flex: 1 },
  name:    { fontSize: '14px', fontWeight: '600', color: '#111827' },
  type:    { fontSize: '11px', color: '#9CA3AF', marginTop: '2px', letterSpacing: '0.5px' },
  balance: { fontSize: '15px', fontWeight: '700' },
  empty:   { color: '#9CA3AF', fontSize: '14px', textAlign: 'center', padding: '20px 0' }
}

export default AccountsOverview