// src/components/transactions/FilterPanel.jsx
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { CATEGORIES } from '../../utils/constants'
import { useAccounts } from '../../hooks/useAccounts'

function FilterPanel({ filters, setFilter, clearFilter, clearAll, activeCount }) {
  const { accounts } = useAccounts()

  return (
    <div style={styles.panel}>

      {/* ── Search bar (full width) ── */}
      <div style={styles.searchWrap}>
        <Search size={16} style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by description..."
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
          style={styles.searchInput}
        />
        {filters.search && (
          <button style={styles.clearBtn} onClick={() => clearFilter('search')}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* ── Filter row ── */}
      <div style={styles.filterRow}>

        {/* Type */}
        <select
          value={filters.type}
          onChange={e => setFilter('type', e.target.value)}
          style={{
            ...styles.select,
            ...(filters.type ? styles.selectActive : {})
          }}
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* Category */}
        <select
          value={filters.category}
          onChange={e => setFilter('category', e.target.value)}
          style={{
            ...styles.select,
            ...(filters.category ? styles.selectActive : {})
          }}
        >
          <option value="">All categories</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Account */}
        {accounts.length > 0 && (
          <select
            value={filters.account_id}
            onChange={e => setFilter('account_id', e.target.value)}
            style={{
              ...styles.select,
              ...(filters.account_id ? styles.selectActive : {})
            }}
          >
            <option value="">All accounts</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        )}

        {/* Date from */}
        <input
          type="date"
          value={filters.dateFrom}
          onChange={e => setFilter('dateFrom', e.target.value)}
          style={{
            ...styles.select,
            ...(filters.dateFrom ? styles.selectActive : {})
          }}
          title="From date"
        />

        {/* Date to */}
        <input
          type="date"
          value={filters.dateTo}
          onChange={e => setFilter('dateTo', e.target.value)}
          style={{
            ...styles.select,
            ...(filters.dateTo ? styles.selectActive : {})
          }}
          title="To date"
        />

        {/* Clear all button — only shown when filters active */}
        {activeCount > 0 && (
          <button onClick={clearAll} style={styles.clearAllBtn}>
            <X size={14} /> Clear all ({activeCount})
          </button>
        )}

      </div>
    </div>
  )
}

const styles = {
  panel: {
    background: '#FFFFFF', borderRadius: '16px',
    padding: '16px 20px', border: '1px solid #F1F5F9',
    marginBottom: '16px',
    display: 'flex', flexDirection: 'column', gap: '12px'
  },
  searchWrap: {
    position: 'relative', display: 'flex', alignItems: 'center'
  },
  searchIcon: {
    position: 'absolute', left: '14px', color: '#9CA3AF', pointerEvents: 'none'
  },
  searchInput: {
    width: '100%', padding: '11px 40px',
    fontSize: '14px', border: '1.5px solid #E5E7EB',
    borderRadius: '10px', outline: 'none',
    background: '#F9FAFB', color: '#111827',
    transition: 'border-color 0.2s'
  },
  clearBtn: {
    position: 'absolute', right: '12px',
    background: '#E5E7EB', border: 'none',
    borderRadius: '50%', width: '20px', height: '20px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: '#6B7280'
  },
  filterRow: {
    display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center'
  },
  select: {
    padding: '9px 14px', borderRadius: '10px',
    border: '1.5px solid #E5E7EB', fontSize: '13px',
    background: '#FFFFFF', color: '#374151',
    cursor: 'pointer', outline: 'none',
    transition: 'border-color 0.2s, background 0.2s'
  },
  selectActive: {
    borderColor: '#6366F1',
    background: '#EEF2FF',
    color: '#4338CA',
    fontWeight: '600'
  },
  clearAllBtn: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '9px 14px', borderRadius: '10px',
    background: '#FEF2F2', border: '1.5px solid #FECACA',
    color: '#DC2626', fontSize: '13px', fontWeight: '600',
    cursor: 'pointer'
  }
}

export default FilterPanel