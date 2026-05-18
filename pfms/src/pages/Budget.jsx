// src/pages/Budget.jsx
import { useState } from 'react'
import { Plus, Target, AlertTriangle, TrendingDown, ShieldCheck } from 'lucide-react'
import { useBudget }      from '../hooks/useBudget'
import BudgetCard         from '../components/budget/BudgetCard'
import BudgetForm         from '../components/budget/BudgetForm'
import EditBudgetForm     from '../components/budget/EditBudgetForm'
import ConfirmDialog      from '../components/common/ConfirmDialog'
import Button             from '../components/common/Button'
import { formatCurrency } from '../utils/formatters'

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function Budget() {
  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1)
  const [selectedYear,  setSelectedYear]  = useState(now.getFullYear())

  const {
    budgetSummary, loading, stats,
    setBudget, deleteBudget
  } = useBudget(selectedMonth, selectedYear)

  // Modal state
  const [showAddForm,  setShowAddForm]  = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [deletingId,   setDeletingId]   = useState(null)

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSet = async (category, limit) => {
    const ok = await setBudget(category, limit)
    if (ok) setShowAddForm(false)
  }

  const handleEdit = async (category, limit) => {
    const ok = await setBudget(category, limit)
    if (ok) setEditingBudget(null)
  }

  const handleDelete = async () => {
    await deleteBudget(deletingId)
    setDeletingId(null)
  }

  // Categories that already have a budget this month (to filter "Add" form)
  const existingCategories = budgetSummary.map(b => b.category)

  // Split into over-budget vs healthy for visual grouping
  const overBudget   = budgetSummary.filter(b => b.isOver)
  const onTrack      = budgetSummary.filter(b => !b.isOver)

  if (loading) {
    return (
      <div style={loadStyle}>
        <p style={{ color:'#9CA3AF' }}>Loading budgets...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Budget Planner</h1>
          <p style={styles.subtitle}>
            {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            {' '}· {budgetSummary.length} categories tracked
          </p>
        </div>
        <div style={styles.headerRight}>
          {/* Month / Year pickers */}
          <select value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))} style={styles.select}>
            {MONTH_NAMES.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
          </select>
          <select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))} style={styles.select}>
            {[now.getFullYear(), now.getFullYear()-1].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <Button onClick={() => setShowAddForm(true)}>
            <Plus size={18}/> Set Budget
          </Button>
        </div>
      </div>

      {/* ── Summary stat cards ── */}
      <div style={styles.statsRow}>
        <StatCard
          icon={Target}
          label="Total Budgeted"
          value={formatCurrency(stats.totalBudgeted)}
          color="#6366F1" bg="#EEF2FF"
        />
        <StatCard
          icon={TrendingDown}
          label="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          color={stats.totalSpent > stats.totalBudgeted ? '#DC2626' : '#059669'}
          bg={stats.totalSpent > stats.totalBudgeted ? '#FEF2F2' : '#ECFDF5'}
        />
        <StatCard
          icon={AlertTriangle}
          label="Over Budget"
          value={`${stats.overBudgetCount} ${stats.overBudgetCount === 1 ? 'category' : 'categories'}`}
          color={stats.overBudgetCount > 0 ? '#DC2626' : '#059669'}
          bg={stats.overBudgetCount > 0 ? '#FEF2F2' : '#ECFDF5'}
          isCurrency={false}
        />
        <StatCard
          icon={ShieldCheck}
          label="Remaining"
          value={formatCurrency(Math.max(stats.totalBudgeted - stats.totalSpent, 0))}
          color="#6366F1" bg="#EEF2FF"
        />
      </div>

      {/* ── Overall progress bar ── */}
      {budgetSummary.length > 0 && (
        <OverallProgress
          spent={stats.totalSpent}
          budgeted={stats.totalBudgeted}
        />
      )}

      {/* ── Empty state ── */}
      {budgetSummary.length === 0 && (
        <EmptyState onAdd={() => setShowAddForm(true)} />
      )}

      {/* ── Over budget section (shown prominently at top) ── */}
      {overBudget.length > 0 && (
        <section style={styles.section}>
          <h2 style={{ ...styles.sectionTitle, color:'#DC2626' }}>
            🚨 Over Budget ({overBudget.length})
          </h2>
          <div style={styles.grid}>
            {overBudget.map(b => (
              <BudgetCard
                key={b.id}
                budget={b}
                onEdit={setEditingBudget}
                onDelete={setDeletingId}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── On track section ── */}
      {onTrack.length > 0 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            ✅ On Track ({onTrack.length})
          </h2>
          <div style={styles.grid}>
            {onTrack.map(b => (
              <BudgetCard
                key={b.id}
                budget={b}
                onEdit={setEditingBudget}
                onDelete={setDeletingId}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Modals ── */}
      {showAddForm && (
        <BudgetForm
          onSubmit={handleSet}
          onClose={() => setShowAddForm(false)}
          existingCategories={existingCategories}
        />
      )}
      {editingBudget && (
        <EditBudgetForm
          budget={editingBudget}
          onSubmit={handleEdit}
          onClose={() => setEditingBudget(null)}
        />
      )}
      {deletingId && (
        <ConfirmDialog
          message="Remove this budget? Your transactions won't be affected."
          onConfirm={handleDelete}
          onCancel={() => setDeletingId(null)}
        />
      )}

    </div>
  )
}

// ── Subcomponents ─────────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, color, bg, isCurrency = true }) {
  return (
    <div style={{ ...styles.statCard, background: bg }}>
      <div style={{ ...styles.statIcon, background: color + '22' }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <p style={styles.statLabel}>{label}</p>
        <p style={{ ...styles.statValue, color }}>{value}</p>
      </div>
    </div>
  )
}

function OverallProgress({ spent, budgeted }) {
  const pct     = budgeted > 0 ? Math.min((spent / budgeted) * 100, 100) : 0
  const isOver  = spent > budgeted
  const barColor = isOver ? '#EF4444' : pct >= 80 ? '#F59E0B' : '#10B981'

  return (
    <div style={styles.overallCard}>
      <div style={styles.overallHeader}>
        <span style={styles.overallLabel}>Overall budget usage</span>
        <span style={{ fontSize:'14px', fontWeight:'700', color: barColor }}>
          {pct.toFixed(1)}%
          {isOver && ' — Over budget!'}
        </span>
      </div>
      <div style={styles.overallTrack}>
        <div style={{ ...styles.overallFill, width:`${pct}%`, background: barColor }} />
      </div>
      <div style={styles.overallNumbers}>
        <span style={{ color:'#6B7280', fontSize:'13px' }}>
          Spent: <strong style={{ color:'#111827' }}>{formatCurrency(spent)}</strong>
        </span>
        <span style={{ color:'#6B7280', fontSize:'13px' }}>
          Budgeted: <strong style={{ color:'#111827' }}>{formatCurrency(budgeted)}</strong>
        </span>
      </div>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div style={styles.emptyState}>
      <Target size={52} color="#D1D5DB" />
      <h3 style={{ color:'#374151', marginTop:'16px', fontSize:'18px' }}>
        No budgets set yet
      </h3>
      <p style={{ color:'#9CA3AF', fontSize:'14px', marginTop:'6px', textAlign:'center', maxWidth:'300px' }}>
        Set monthly spending limits for your categories and track them in real time
      </p>
      <button onClick={onAdd} style={styles.emptyBtn}>
        + Set your first budget
      </button>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const loadStyle = { display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }

const styles = {
  page:         { padding:'32px', maxWidth:'1100px', margin:'0 auto' },
  header:       { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px', flexWrap:'wrap', gap:'16px' },
  title:        { fontSize:'28px', fontWeight:'700', color:'#111827' },
  subtitle:     { fontSize:'14px', color:'#9CA3AF', marginTop:'4px' },
  headerRight:  { display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' },
  select:       { padding:'10px 14px', borderRadius:'10px', border:'1.5px solid #E5E7EB', fontSize:'14px', background:'#FFFFFF', color:'#111827', cursor:'pointer', outline:'none' },
  statsRow:     { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px', marginBottom:'20px' },
  statCard:     { borderRadius:'14px', padding:'18px', display:'flex', alignItems:'center', gap:'14px' },
  statIcon:     { borderRadius:'10px', padding:'10px', flexShrink:0 },
  statLabel:    { fontSize:'12px', color:'#6B7280', marginBottom:'4px', fontWeight:'500' },
  statValue:    { fontSize:'20px', fontWeight:'700' },
  overallCard:  { background:'#FFFFFF', borderRadius:'16px', padding:'20px 24px', border:'1px solid #F1F5F9', marginBottom:'24px' },
  overallHeader:{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'12px' },
  overallLabel: { fontSize:'14px', fontWeight:'600', color:'#374151' },
  overallTrack: { height:'12px', background:'#F1F5F9', borderRadius:'99px', overflow:'hidden', marginBottom:'10px' },
  overallFill:  { height:'100%', borderRadius:'99px', transition:'width 0.6s ease' },
  overallNumbers:{ display:'flex', justifyContent:'space-between' },
  section:      { marginBottom:'28px' },
  sectionTitle: { fontSize:'16px', fontWeight:'700', color:'#374151', marginBottom:'14px' },
  grid:         { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px,1fr))', gap:'16px' },
  emptyState:   { display:'flex', flexDirection:'column', alignItems:'center', padding:'60px 20px', background:'#FFFFFF', borderRadius:'16px', border:'1px solid #F1F5F9', marginTop:'8px' },
  emptyBtn:     { marginTop:'20px', padding:'12px 24px', background:'linear-gradient(135deg,#6366F1,#8B5CF6)', color:'#fff', border:'none', borderRadius:'10px', fontSize:'14px', fontWeight:'600', cursor:'pointer' }
}

export default Budget