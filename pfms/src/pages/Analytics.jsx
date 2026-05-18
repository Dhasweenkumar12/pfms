// src/pages/Analytics.jsx
import { useState, useEffect, useCallback } from 'react'
import { supabase }       from '../lib/supabase'
import { useAuth }        from '../context/AuthContext'
import { formatCurrency } from '../utils/formatters'
import { CATEGORY_COLORS } from '../utils/constants'
import PieChart from '../components/charts/PieChart'
import BarChart from '../components/charts/BarChart'

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function Analytics() {
  const { user } = useAuth()

  // Selected month/year controls
  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1)
  const [selectedYear,  setSelectedYear]  = useState(now.getFullYear())

  const [monthlyData,   setMonthlyData]   = useState(null)
  const [trends,        setTrends]        = useState([])
  const [loading,       setLoading]       = useState(true)

  const fetchAnalytics = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const monthStart = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`
    const monthEnd   = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0]

    // Fetch this month's transactions
    const { data: txData } = await supabase
      .from('transactions')
      .select('type, amount, category, date')
      .eq('user_id', user.id)
      .gte('date', monthStart)
      .lte('date', monthEnd)

    const transactions = txData || []

    // Build category breakdown
    const categoryMap = {}
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount
      })

    // Sort categories by spend amount (highest first)
    const sortedCategories = Object.entries(categoryMap)
      .sort(([, a], [, b]) => b - a)

    const totalExpense = Object.values(categoryMap).reduce((s, v) => s + v, 0)
    const totalIncome  = transactions
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0)

    setMonthlyData({ categoryMap, sortedCategories, totalExpense, totalIncome })

    // Fetch 6 month trends (reuse the same pattern as dashboard)
    const trendData = await fetchSixMonthTrends(user.id, selectedMonth, selectedYear)
    setTrends(trendData)

    setLoading(false)
  }, [user, selectedMonth, selectedYear])

  useEffect(() => { fetchAnalytics() }, [fetchAnalytics])

  if (loading) {
    return (
      <div style={loadStyle}>
        <p style={{ color: '#9CA3AF' }}>Loading analytics...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>

      {/* ── Header + Month Picker ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Analytics</h1>
          <p style={styles.subtitle}>Understand where your money goes</p>
        </div>
        {/* Month / Year selectors */}
        <div style={styles.pickers}>
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(Number(e.target.value))}
            style={styles.select}
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
            style={styles.select}
          >
            {/* Show last 3 years */}
            {[now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Summary Row ── */}
      <div style={styles.summaryRow}>
        <SummaryPill label="Total Income"  value={formatCurrency(monthlyData.totalIncome)}  color="#059669" bg="#ECFDF5" />
        <SummaryPill label="Total Expense" value={formatCurrency(monthlyData.totalExpense)} color="#DC2626" bg="#FEF2F2" />
        <SummaryPill
          label="Net Savings"
          value={formatCurrency(monthlyData.totalIncome - monthlyData.totalExpense)}
          color={monthlyData.totalIncome >= monthlyData.totalExpense ? '#059669' : '#DC2626'}
          bg={monthlyData.totalIncome >= monthlyData.totalExpense ? '#ECFDF5' : '#FEF2F2'}
        />
      </div>

      {/* ── Charts Row ── */}
      <div style={styles.chartsRow}>
        {/* Pie / Donut chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>Spending by Category</h3>
          <PieChart categoryBreakdown={monthlyData.categoryMap} />
        </div>

        {/* 6-month bar chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.cardTitle}>6-Month Trend</h3>
          <BarChart trends={trends} />
        </div>
      </div>

      {/* ── Top Categories List ── */}
      <div style={styles.categoryCard}>
        <h3 style={styles.cardTitle}>Top Spending Categories</h3>
        {monthlyData.sortedCategories.length === 0 ? (
          <p style={{ color: '#9CA3AF', fontSize: '14px', padding: '20px 0' }}>
            No expense data for this month
          </p>
        ) : (
          <div style={styles.categoryList}>
            {monthlyData.sortedCategories.map(([cat, amount]) => {
              const pct   = monthlyData.totalExpense > 0
                ? (amount / monthlyData.totalExpense * 100).toFixed(1)
                : 0
              const color = CATEGORY_COLORS[cat] || '#9CA3AF'

              return (
                <div key={cat} style={styles.categoryRow}>
                  {/* Category name + bar */}
                  <div style={styles.catLeft}>
                    <span style={{ ...styles.catDot, background: color }} />
                    <span style={styles.catName}>{cat}</span>
                  </div>
                  {/* Progress bar */}
                  <div style={styles.barTrack}>
                    <div style={{
                      ...styles.barFill,
                      width: `${pct}%`,
                      background: color
                    }} />
                  </div>
                  {/* Amount + percentage */}
                  <div style={styles.catRight}>
                    <span style={styles.catAmount}>{formatCurrency(amount)}</span>
                    <span style={styles.catPct}>{pct}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}

// ── Subcomponents ─────────────────────────────────────────────────────────────

function SummaryPill({ label, value, color, bg }) {
  return (
    <div style={{ ...styles.pill, background: bg }}>
      <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</p>
      <p style={{ fontSize: '20px', fontWeight: '700', color }}>{value}</p>
    </div>
  )
}

// ── Fetch helper (same as dashboard) ─────────────────────────────────────────

async function fetchSixMonthTrends(userId, selectedMonth, selectedYear) {
  const months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(selectedYear, selectedMonth - 1 - i, 1)
    const y = d.getFullYear()
    const m = d.getMonth() + 1
    months.push({
      label: d.toLocaleString('default', { month: 'short' }),
      start: `${y}-${String(m).padStart(2, '0')}-01`,
      end:   new Date(y, m, 0).toISOString().split('T')[0]
    })
  }

  const { data } = await supabase
    .from('transactions')
    .select('type, amount, date')
    .eq('user_id', userId)
    .gte('date', months[0].start)
    .lte('date', months[5].end)

  return months.map(m => ({
    label:   m.label,
    income:  (data || []).filter(t => t.date >= m.start && t.date <= m.end && t.type === 'income') .reduce((s, t) => s + t.amount, 0),
    expense: (data || []).filter(t => t.date >= m.start && t.date <= m.end && t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  }))
}

// ── Styles ────────────────────────────────────────────────────────────────────
const loadStyle = { display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }

const styles = {
  page:         { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  header:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  title:        { fontSize: '28px', fontWeight: '700', color: '#111827' },
  subtitle:     { fontSize: '14px', color: '#9CA3AF', marginTop: '4px' },
  pickers:      { display: 'flex', gap: '10px' },
  select: {
    padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #E5E7EB',
    fontSize: '14px', background: '#FFFFFF', color: '#111827',
    cursor: 'pointer', outline: 'none'
  },
  summaryRow:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' },
  pill:         { borderRadius: '14px', padding: '16px 20px' },
  chartsRow:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '24px' },
  chartCard:    { background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' },
  cardTitle:    { fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '20px' },
  categoryCard: { background: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #F1F5F9' },
  categoryList: { display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' },
  categoryRow:  { display: 'flex', alignItems: 'center', gap: '16px' },
  catLeft:      { display: 'flex', alignItems: 'center', gap: '8px', width: '180px', flexShrink: 0 },
  catDot:       { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  catName:      { fontSize: '14px', fontWeight: '500', color: '#374151', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  barTrack:     { flex: 1, height: '8px', background: '#F1F5F9', borderRadius: '99px', overflow: 'hidden' },
  barFill:      { height: '100%', borderRadius: '99px', transition: 'width 0.5s ease' },
  catRight:     { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: '120px', flexShrink: 0 },
  catAmount:    { fontSize: '14px', fontWeight: '700', color: '#111827' },
  catPct:       { fontSize: '12px', color: '#9CA3AF' }
}

export default Analytics