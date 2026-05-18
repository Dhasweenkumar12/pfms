// src/components/budget/BudgetCard.jsx
import { Pencil, Trash2, AlertTriangle, CheckCircle } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'
import { CATEGORY_COLORS } from '../../utils/constants'

// Bar color changes based on how much of the budget is used
function getBarColor(percentage, isOver) {
  if (isOver)          return '#EF4444'   // red   — over budget
  if (percentage >= 80) return '#F59E0B'  // amber — warning zone
  return '#10B981'                        // green — healthy
}

function BudgetCard({ budget, onEdit, onDelete }) {
  const {
    category, monthly_limit, spent,
    remaining, percentage, isOver, isWarning
  } = budget

  const barColor  = getBarColor(percentage, isOver)
  const catColor  = CATEGORY_COLORS[category] || '#9CA3AF'

  return (
    <div style={{
      ...styles.card,
      borderColor: isOver ? '#FECACA' : isWarning ? '#FDE68A' : '#F1F5F9',
      background:  isOver ? '#FFFAFA' : isWarning ? '#FFFDF0' : '#FFFFFF'
    }}>

      {/* ── Top row: category name + status badge + actions ── */}
      <div style={styles.topRow}>
        <div style={styles.catInfo}>
          <span style={{ ...styles.catDot, background: catColor }} />
          <span style={styles.catName}>{category}</span>
        </div>

        <div style={styles.topRight}>
          {/* Status badge */}
          {isOver ? (
            <span style={styles.badgeRed}>
              <AlertTriangle size={12} /> Over budget
            </span>
          ) : isWarning ? (
            <span style={styles.badgeAmber}>
              <AlertTriangle size={12} /> {percentage.toFixed(0)}% used
            </span>
          ) : (
            <span style={styles.badgeGreen}>
              <CheckCircle size={12} /> On track
            </span>
          )}

          {/* Edit / Delete */}
          <button style={styles.iconBtn} onClick={() => onEdit(budget)} title="Edit">
            <Pencil size={14} />
          </button>
          <button style={{ ...styles.iconBtn, color:'#EF4444' }} onClick={() => onDelete(budget.id)} title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div style={styles.barTrack}>
        <div style={{
          ...styles.barFill,
          width:      `${Math.min(percentage, 100)}%`,
          background: barColor
        }} />
      </div>

      {/* ── Spend numbers ── */}
      <div style={styles.numbers}>
        <div>
          <span style={styles.numLabel}>Spent</span>
          <span style={{ ...styles.numValue, color: barColor }}>
            {formatCurrency(spent)}
          </span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <span style={styles.numLabel}>Limit</span>
          <span style={styles.numValue}>{formatCurrency(monthly_limit)}</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={styles.numLabel}>{isOver ? 'Over by' : 'Remaining'}</span>
          <span style={{
            ...styles.numValue,
            color: isOver ? '#EF4444' : '#059669'
          }}>
            {formatCurrency(Math.abs(remaining))}
          </span>
        </div>
      </div>

    </div>
  )
}

const styles = {
  card: {
    borderRadius: '16px', padding: '20px',
    border: '1.5px solid', transition: 'all 0.2s',
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
  },
  topRow:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' },
  catInfo:   { display:'flex', alignItems:'center', gap:'10px' },
  catDot:    { width:'12px', height:'12px', borderRadius:'50%', flexShrink:0 },
  catName:   { fontSize:'15px', fontWeight:'700', color:'#111827' },
  topRight:  { display:'flex', alignItems:'center', gap:'8px' },

  // Status badges
  badgeRed:   { display:'flex', alignItems:'center', gap:'4px', padding:'4px 10px', borderRadius:'99px', background:'#FEE2E2', color:'#DC2626', fontSize:'12px', fontWeight:'600' },
  badgeAmber: { display:'flex', alignItems:'center', gap:'4px', padding:'4px 10px', borderRadius:'99px', background:'#FEF3C7', color:'#92400E', fontSize:'12px', fontWeight:'600' },
  badgeGreen: { display:'flex', alignItems:'center', gap:'4px', padding:'4px 10px', borderRadius:'99px', background:'#D1FAE5', color:'#065F46', fontSize:'12px', fontWeight:'600' },

  iconBtn: { background:'#F8FAFC', border:'1px solid #E5E7EB', borderRadius:'8px', padding:'6px', cursor:'pointer', color:'#6B7280', display:'flex', alignItems:'center' },

  barTrack:  { height:'10px', background:'#F1F5F9', borderRadius:'99px', overflow:'hidden', marginBottom:'16px' },
  barFill:   { height:'100%', borderRadius:'99px', transition:'width 0.6s ease, background 0.3s ease' },

  numbers:   { display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'8px' },
  numLabel:  { display:'block', fontSize:'11px', color:'#9CA3AF', marginBottom:'3px', textTransform:'uppercase', letterSpacing:'0.4px' },
  numValue:  { fontSize:'15px', fontWeight:'700', color:'#111827' }
}

export default BudgetCard