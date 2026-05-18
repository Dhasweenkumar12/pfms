// src/components/transactions/FilterBadges.jsx
import { X } from 'lucide-react'

// Shows one removable badge per active filter
function FilterBadges({ activeFilters, clearFilter }) {
  if (activeFilters.length === 0) return null

  return (
    <div style={styles.row}>
      <span style={styles.showing}>Showing filtered results:</span>
      {activeFilters.map(({ key, label }) => (
        <span key={key} style={styles.badge}>
          {label}
          <button
            style={styles.remove}
            onClick={() => clearFilter(key)}
            title={`Remove ${label} filter`}
          >
            <X size={11} />
          </button>
        </span>
      ))}
    </div>
  )
}

const styles = {
  row: {
    display: 'flex', flexWrap: 'wrap',
    alignItems: 'center', gap: '8px',
    marginBottom: '14px'
  },
  showing: { fontSize: '13px', color: '#6B7280' },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '4px 10px 4px 12px',
    background: '#EEF2FF', color: '#4338CA',
    borderRadius: '99px', fontSize: '12px', fontWeight: '600',
    border: '1px solid #C7D2FE'
  },
  remove: {
    background: '#C7D2FE', border: 'none',
    borderRadius: '50%', width: '16px', height: '16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: '#4338CA', padding: 0
  }
}

export default FilterBadges