// src/components/dashboard/StatCard.jsx
import { TrendingUp, TrendingDown } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

function StatCard({ label, amount, icon: Icon, color, bg, trend, isCurrency = true }) {
  return (
    <div style={{ ...styles.card, background: bg }}>
      {/* Icon */}
      <div style={{ ...styles.iconBox, background: color + '22' }}>
        <Icon size={22} color={color} />
      </div>

      {/* Content */}
      <div style={styles.content}>
        <p style={styles.label}>{label}</p>
        <p style={{ ...styles.value, color }}>
          {isCurrency
            ? formatCurrency(Math.abs(amount))
            : `${amount}%`
          }
        </p>

        {/* Optional trend indicator */}
        {trend !== undefined && (
          <div style={styles.trend}>
            {trend >= 0
              ? <TrendingUp  size={13} color="#059669" />
              : <TrendingDown size={13} color="#DC2626" />
            }
            <span style={{ color: trend >= 0 ? '#059669' : '#DC2626', fontSize: '12px' }}>
              {Math.abs(trend)}% vs last month
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  card: {
    borderRadius: '16px', padding: '20px',
    display: 'flex', alignItems: 'flex-start', gap: '16px',
    border: '1px solid rgba(0,0,0,0.04)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  iconBox:  { borderRadius: '12px', padding: '12px', flexShrink: 0 },
  content:  { flex: 1 },
  label:    { fontSize: '13px', color: '#6B7280', marginBottom: '6px', fontWeight: '500' },
  value:    { fontSize: '24px', fontWeight: '700', marginBottom: '4px' },
  trend:    { display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }
}

export default StatCard