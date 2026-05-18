// src/pages/Transactions.jsx
import { useState } from 'react'
import { Plus, Receipt } from 'lucide-react'
import { useTransactions }  from '../hooks/useTransactions'
import TransactionCard      from '../components/transactions/TransactionCard'
import TransactionForm      from '../components/transactions/TransactionForm'
import ConfirmDialog        from '../components/common/ConfirmDialog'
import Button               from '../components/common/Button'

function Transactions() {
  const { transactions, loading, stats, addTransaction, updateTransaction, deleteTransaction }
    = useTransactions()

  // Modal state
  const [showForm,    setShowForm]    = useState(false)
  const [editingTx,   setEditingTx]   = useState(null)   // tx being edited
  const [deletingTx,  setDeletingTx]  = useState(null)   // tx pending delete

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleAdd = async (formData) => {
    const success = await addTransaction(formData)
    if (success) setShowForm(false)
  }

  const handleEdit = async (formData) => {
    const success = await updateTransaction(editingTx.id, formData, editingTx)
    if (success) setEditingTx(null)
  }

  const handleDelete = async () => {
    await deleteTransaction(deletingTx)
    setDeletingTx(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={styles.page}>

      {/* ── Page Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Transactions</h1>
          <p style={styles.subtitle}>{transactions.length} total records</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus size={18} /> Add Transaction
        </Button>
      </div>

      {/* ── Summary Cards ── */}
      <div style={styles.summaryRow}>
        <SummaryCard label="Total Income"  amount={stats.totalIncome}  color="#059669" bg="#ECFDF5" />
        <SummaryCard label="Total Expense" amount={stats.totalExpense} color="#DC2626" bg="#FEF2F2" />
        <SummaryCard label="Net Balance"   amount={stats.balance}
          color={stats.balance >= 0 ? '#059669' : '#DC2626'}
          bg={stats.balance >= 0 ? '#ECFDF5' : '#FEF2F2'}
        />
      </div>

      {/* ── Transaction List ── */}
      <div style={styles.listSection}>
        {loading ? (
          <LoadingState />
        ) : transactions.length === 0 ? (
          <EmptyState onAdd={() => setShowForm(true)} />
        ) : (
          <div style={styles.list}>
            {transactions.map(tx => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onEdit={tx => setEditingTx(tx)}
                onDelete={tx => setDeletingTx(tx)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      {showForm && (
        <TransactionForm
          onSubmit={handleAdd}
          onClose={() => setShowForm(false)}
        />
      )}
      {editingTx && (
        <TransactionForm
          initialData={editingTx}
          onSubmit={handleEdit}
          onClose={() => setEditingTx(null)}
        />
      )}
      {deletingTx && (
        <ConfirmDialog
          message={`Delete this ${deletingTx.type} of ₹${deletingTx.amount}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingTx(null)}
        />
      )}

    </div>
  )
}

// ── Small reusable subcomponents ─────────────────────────────────────────────

function SummaryCard({ label, amount, color, bg }) {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR'
  }).format(Math.abs(amount))

  return (
    <div style={{ ...styles.summaryCard, background: bg }}>
      <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '6px' }}>{label}</p>
      <p style={{ fontSize: '22px', fontWeight: '700', color }}>{formatted}</p>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div style={styles.emptyState}>
      <Receipt size={48} color="#D1D5DB" />
      <h3 style={{ color: '#374151', marginTop: '16px' }}>No transactions yet</h3>
      <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '4px' }}>
        Add your first transaction to get started
      </p>
      <button onClick={onAdd} style={styles.emptyBtn}>
        + Add your first transaction
      </button>
    </div>
  )
}

function LoadingState() {
  return (
    <div style={styles.emptyState}>
      <p style={{ color: '#9CA3AF' }}>Loading transactions...</p>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  page:        { padding: '32px', maxWidth: '900px', margin: '0 auto' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  title:       { fontSize: '28px', fontWeight: '700', color: '#111827' },
  subtitle:    { fontSize: '14px', color: '#9CA3AF', marginTop: '4px' },
  summaryRow:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' },
  summaryCard: { borderRadius: '16px', padding: '20px 24px' },
  listSection: { background: '#FFFFFF', borderRadius: '16px', padding: '8px', border: '1px solid #F1F5F9' },
  list:        { display: 'flex', flexDirection: 'column', gap: '4px' },
  emptyState:  { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 20px' },
  emptyBtn: {
    marginTop: '20px', padding: '12px 24px',
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    color: '#fff', border: 'none', borderRadius: '10px',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer'
  }
}

export default Transactions