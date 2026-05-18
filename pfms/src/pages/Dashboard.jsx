// src/pages/Dashboard.jsx
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank
} from 'lucide-react'
import { useDashboard }        from '../hooks/useDashboard'
import StatCard                from '../components/dashboard/StatCard'
import RecentTransactions      from '../components/dashboard/RecentTransactions'
import AccountsOverview        from '../components/dashboard/AccountsOverview'
import BarChart                from '../components/charts/BarChart'
import { useAuth }             from '../context/AuthContext'
import { getCurrentMonth, getCurrentYear } from '../utils/formatters'

// Month name helper
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

function Dashboard() {
  const { user }       = useAuth()
  const { data, loading } = useDashboard()

  const firstName = user?.user_metadata?.full_name?.split(' ')[0]
               || user?.email?.split('@')[0]
               || 'there'

  const currentMonthName = MONTH_NAMES[getCurrentMonth() - 1]

  if (loading) return <LoadingScreen />

  return (
    <div style={styles.page}>

      {/* ── Greeting ── */}
      <div style={styles.greeting}>
        <div>
          <h1 style={styles.greetTitle}>
            Good {getTimeOfDay()}, {firstName} 👋
          </h1>
          <p style={styles.greetSub}>
            Here's your financial summary for {currentMonthName}
          </p>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={styles.statsGrid}>
        <StatCard
          label="Total Balance"
          amount={data.totalBalance}
          icon={Wallet}
          color="#6366F1"
          bg="#EEF2FF"
        />
        <StatCard
          label={`${currentMonthName} Income`}
          amount={data.monthlyIncome}
          icon={TrendingUp}
          color="#059669"
          bg="#ECFDF5"
        />
        <StatCard
          label={`${currentMonthName} Expenses`}
          amount={data.monthlyExpense}
          icon={TrendingDown}
          color="#DC2626"
          bg="#FEF2F2"
        />
        <StatCard
          label="Savings Rate"
          amount={parseFloat(data.savingsRate)}
          icon={PiggyBank}
          color="#F59E0B"
          bg="#FFFBEB"
          isCurrency={false}
        />
      </div>

      {/* ── Bar Chart + Accounts ── */}
      <div style={styles.midRow}>
        {/* Bar chart — takes 2/3 of width */}
        <div style={{ ...styles.chartCard, flex: 2 }}>
          <h3 style={styles.cardTitle}>Income vs Expenses — Last 6 Months</h3>
          <BarChart trends={data.monthlyTrends} />
        </div>

        {/* Accounts — takes 1/3 */}
        <div style={{ flex: 1 }}>
          <AccountsOverview accounts={data.accounts} />
        </div>
      </div>

      {/* ── Recent Transactions ── */}
      <RecentTransactions transactions={data.recentTransactions} />

    </div>
  )
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getTimeOfDay() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', height: '100vh'
    }}>
      <p style={{ color: '#9CA3AF', fontSize: '16px' }}>Loading your dashboard...</p>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  page:      { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  greeting:  { marginBottom: '28px' },
  greetTitle:{ fontSize: '28px', fontWeight: '700', color: '#111827' },
  greetSub:  { fontSize: '15px', color: '#6B7280', marginTop: '4px' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px', marginBottom: '24px'
  },
  midRow: {
    display: 'flex', gap: '20px',
    marginBottom: '24px',
    flexWrap: 'wrap'                    // stacks on smaller screens
  },
  chartCard: {
    background: '#FFFFFF', borderRadius: '16px',
    padding: '24px', border: '1px solid #F1F5F9',
    minWidth: '0'                        // prevents flex overflow
  },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '20px' }
}

export default Dashboard