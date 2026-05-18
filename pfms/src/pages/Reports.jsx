// src/pages/Reports.jsx
import { useState, useEffect, useCallback } from 'react'
import { Download, FileText, TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react'
import { supabase }          from '../lib/supabase'
import { useAuth }           from '../context/AuthContext'
import { formatCurrency, formatDate } from '../utils/formatters'
import { CATEGORY_COLORS }   from '../utils/constants'
import { exportTransactionsToCSV, buildReportFilename } from '../utils/exportCSV'
import Button from '../components/common/Button'

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function Reports() {
  const { user } = useAuth()
  const now = new Date()

  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1)
  const [selectedYear,  setSelectedYear]  = useState(now.getFullYear())

  const [transactions, setTransactions] = useState([])
  const [summary,      setSummary]      = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [exporting,    setExporting]    = useState(false)

  // ── Fetch report data ─────────────────────────────────────────────────────
  const fetchReport = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const monthStart = `${selectedYear}-${String(selectedMonth).padStart(2,'0')}-01`
    const monthEnd   = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0]

    const { data } = await supabase
      .from('transactions')
      .select('*, accounts(name, type)')
      .eq('user_id', user.id)
      .gte('date', monthStart)
      .lte('date', monthEnd)
      .order('date', { ascending: false })

    const txList = data || []
    setTransactions(txList)

    // Compute summary stats
    const income  = txList.filter(t => t.type === 'income') .reduce((s,t) => s + t.amount, 0)
    const expense = txList.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0)

    // Category breakdown (expenses only)
    const catMap = {}
    txList.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount
    })
    const topCategories = Object.entries(catMap)
      .sort(([,a],[,b]) => b - a)
      .slice(0, 5)                       // top 5 only

    setSummary({ income, expense, net: income - expense, topCategories, total: txList.length })
    setLoading(false)
  }, [user, selectedMonth, selectedYear])

  useEffect(() => { fetchReport() }, [fetchReport])

  // ── Export handler ────────────────────────────────────────────────────────
  const handleExport = async () => {
    setExporting(true)
    const filename = buildReportFilename(selectedMonth, selectedYear)
    exportTransactionsToCSV(transactions, filename)
    // Small delay so button feedback is visible
    setTimeout(() => setExporting(false), 800)
  }

  const monthLabel = `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`

  if (loading) {
    return (
      <div style={loadStyle}>
        <p style={{ color:'#9CA3AF' }}>Generating report...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Reports</h1>
          <p style={styles.subtitle}>Download your monthly transaction history</p>
        </div>
        {/* Month / Year selectors */}
        <div style={styles.headerRight}>
          <select value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))} style={styles.select}>
            {MONTH_NAMES.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
          </select>
          <select value={selectedYear}  onChange={e => setSelectedYear(Number(e.target.value))} style={styles.select}>
            {[now.getFullYear(), now.getFullYear()-1, now.getFullYear()-2].map(y =>
              <option key={y} value={y}>{y}</option>
            )}
          </select>
        </div>
      </div>

      {/* ── Report Preview Card ── */}
      <div style={styles.previewCard}>

        {/* Card header with download button */}
        <div style={styles.previewHeader}>
          <div style={styles.previewTitle}>
            <FileText size={22} color="#6366F1" />
            <div>
              <h2 style={styles.reportName}>Monthly Report — {monthLabel}</h2>
              <p style={styles.reportMeta}>{summary.total} transactions</p>
            </div>
          </div>
          <Button
            onClick={handleExport}
            loading={exporting}
            disabled={summary.total === 0}
          >
            <Download size={16} />
            {exporting ? 'Preparing...' : 'Download CSV'}
          </Button>
        </div>

        {/* ── Summary Stats ── */}
        {summary.total === 0 ? (
          <div style={styles.noData}>
            <FileText size={40} color="#D1D5DB" />
            <p style={{ color:'#6B7280', marginTop:'12px', fontWeight:'500' }}>
              No transactions in {monthLabel}
            </p>
            <p style={{ color:'#9CA3AF', fontSize:'13px', marginTop:'4px' }}>
              Select a different month or add transactions first
            </p>
          </div>
        ) : (
          <>
            <div style={styles.statsRow}>
              <ReportStat icon={TrendingUp}    label="Income"  value={formatCurrency(summary.income)}  color="#059669" bg="#ECFDF5" />
              <ReportStat icon={TrendingDown}  label="Expense" value={formatCurrency(summary.expense)} color="#DC2626" bg="#FEF2F2" />
              <ReportStat
                icon={ArrowLeftRight}
                label="Net Savings"
                value={formatCurrency(Math.abs(summary.net))}
                color={summary.net >= 0 ? '#059669' : '#DC2626'}
                bg={summary.net >= 0 ? '#ECFDF5' : '#FEF2F2'}
                prefix={summary.net >= 0 ? 'Saved' : 'Deficit'}
              />
            </div>

            {/* ── Top Spending Categories ── */}
            {summary.topCategories.length > 0 && (
              <div style={styles.topCats}>
                <h3 style={styles.sectionTitle}>Top Spending Categories</h3>
                <div style={styles.catList}>
                  {summary.topCategories.map(([cat, amount]) => (
                    <div key={cat} style={styles.catRow}>
                      <span style={{
                        ...styles.catDot,
                        background: CATEGORY_COLORS[cat] || '#9CA3AF'
                      }} />
                      <span style={styles.catName}>{cat}</span>
                      <span style={styles.catAmount}>{formatCurrency(amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Transaction Preview Table ── */}
            <div style={styles.tableSection}>
              <h3 style={styles.sectionTitle}>
                Transaction Preview
                <span style={styles.previewNote}>
                  {transactions.length > 10
                    ? ` (showing 10 of ${transactions.length} — full data in CSV)`
                    : ` (${transactions.length} transactions)`}
                </span>
              </h3>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      <th style={styles.th}>Date</th>
                      <th style={styles.th}>Category</th>
                      <th style={styles.th}>Description</th>
                      <th style={styles.th}>Account</th>
                      <th style={{ ...styles.th, textAlign:'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.slice(0, 10).map((tx, i) => (
                      <tr
                        key={tx.id}
                        style={{ ...styles.tr, background: i % 2 === 0 ? '#FFFFFF' : '#F9FAFB' }}
                      >
                        <td style={styles.td}>{formatDate(tx.date)}</td>
                        <td style={styles.td}>
                          <span style={{
                            ...styles.catBadge,
                            background: (CATEGORY_COLORS[tx.category] || '#9CA3AF') + '22',
                            color: CATEGORY_COLORS[tx.category] || '#6B7280'
                          }}>
                            {tx.category}
                          </span>
                        </td>
                        <td style={{ ...styles.td, color:'#6B7280' }}>
                          {tx.description || '—'}
                        </td>
                        <td style={{ ...styles.td, color:'#6B7280' }}>
                          {tx.accounts?.name || '—'}
                        </td>
                        <td style={{
                          ...styles.td, textAlign:'right',
                          fontWeight:'700',
                          color: tx.type === 'income' ? '#059669' : '#DC2626'
                        }}>
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Download prompt at the bottom */}
              {transactions.length > 0 && (
                <div style={styles.downloadPrompt}>
                  <p style={{ color:'#6B7280', fontSize:'13px' }}>
                    📥 The downloaded CSV includes all {transactions.length} transactions with full details
                  </p>
                  <button
                    onClick={handleExport}
                    disabled={exporting}
                    style={styles.downloadLink}
                  >
                    Download full report →
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

    </div>
  )
}

// ── Subcomponents ─────────────────────────────────────────────────────────────

function ReportStat({ icon: Icon, label, value, color, bg, prefix }) {
  return (
    <div style={{ ...styles.reportStat, background: bg }}>
      <div style={{ ...styles.statIcon, background: color + '22' }}>
        <Icon size={18} color={color} />
      </div>
      <div>
        {prefix && <p style={{ fontSize:'11px', color, fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.5px' }}>{prefix}</p>}
        <p style={{ fontSize:'11px', color:'#6B7280', marginBottom:'4px' }}>{label}</p>
        <p style={{ fontSize:'20px', fontWeight:'700', color }}>{value}</p>
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const loadStyle = { display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }

const styles = {
  page:          { padding:'32px', maxWidth:'1000px', margin:'0 auto' },
  header:        { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'24px', flexWrap:'wrap', gap:'16px' },
  title:         { fontSize:'28px', fontWeight:'700', color:'#111827' },
  subtitle:      { fontSize:'14px', color:'#9CA3AF', marginTop:'4px' },
  headerRight:   { display:'flex', gap:'10px', alignItems:'center', flexWrap:'wrap' },
  select:        { padding:'10px 14px', borderRadius:'10px', border:'1.5px solid #E5E7EB', fontSize:'14px', background:'#FFFFFF', color:'#111827', cursor:'pointer', outline:'none' },

  previewCard:   { background:'#FFFFFF', borderRadius:'20px', padding:'28px', border:'1px solid #F1F5F9', boxShadow:'0 2px 12px rgba(0,0,0,0.05)' },
  previewHeader: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px', flexWrap:'wrap', gap:'16px' },
  previewTitle:  { display:'flex', alignItems:'center', gap:'14px' },
  reportName:    { fontSize:'18px', fontWeight:'700', color:'#111827' },
  reportMeta:    { fontSize:'13px', color:'#9CA3AF', marginTop:'2px' },

  noData:        { display:'flex', flexDirection:'column', alignItems:'center', padding:'48px 0' },

  statsRow:      { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px,1fr))', gap:'16px', marginBottom:'24px' },
  reportStat:    { borderRadius:'14px', padding:'16px 20px', display:'flex', alignItems:'center', gap:'14px' },
  statIcon:      { borderRadius:'10px', padding:'10px', flexShrink:0 },

  topCats:       { background:'#F9FAFB', borderRadius:'14px', padding:'20px', marginBottom:'24px' },
  sectionTitle:  { fontSize:'15px', fontWeight:'700', color:'#374151', marginBottom:'14px' },
  previewNote:   { fontSize:'12px', color:'#9CA3AF', fontWeight:'400', marginLeft:'6px' },
  catList:       { display:'flex', flexDirection:'column', gap:'10px' },
  catRow:        { display:'flex', alignItems:'center', gap:'10px' },
  catDot:        { width:'10px', height:'10px', borderRadius:'50%', flexShrink:0 },
  catName:       { flex:1, fontSize:'14px', color:'#374151' },
  catAmount:     { fontSize:'14px', fontWeight:'700', color:'#111827' },

  tableSection:  { marginTop:'8px' },
  tableWrap:     { overflowX:'auto', borderRadius:'12px', border:'1px solid #F1F5F9' },
  table:         { width:'100%', borderCollapse:'collapse', fontSize:'13px' },
  thead:         { background:'#F8FAFC' },
  th:            { padding:'12px 16px', textAlign:'left', fontWeight:'600', color:'#6B7280', fontSize:'12px', textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid #F1F5F9' },
  tr:            { transition:'background 0.15s' },
  td:            { padding:'12px 16px', color:'#111827', borderBottom:'1px solid #F9FAFB', fontSize:'13px' },
  catBadge:      { display:'inline-block', padding:'3px 8px', borderRadius:'6px', fontSize:'11px', fontWeight:'600' },

  downloadPrompt:{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'16px', padding:'14px 16px', background:'#F0FDF4', borderRadius:'12px', flexWrap:'wrap', gap:'8px' },
  downloadLink:  { background:'none', border:'none', color:'#059669', fontWeight:'600', fontSize:'13px', cursor:'pointer', textDecoration:'underline' }
}

export default Reports