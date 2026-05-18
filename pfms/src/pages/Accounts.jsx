// src/pages/Accounts.jsx
import { useState } from 'react'
import { Plus, Wallet, Building2, Smartphone, Pencil, Trash2 } from 'lucide-react'
import { useAccounts }    from '../hooks/useAccounts'
import ConfirmDialog      from '../components/common/ConfirmDialog'
import Button             from '../components/common/Button'
import { formatCurrency } from '../utils/formatters'
import { supabase }       from '../lib/supabase'
import { useAuth }        from '../context/AuthContext'
import { usePageTitle }   from '../hooks/usePageTitle'
import toast              from 'react-hot-toast'

// Config for each account type — icon, color, background, display label
const ACCOUNT_CONFIG = {
  cash: { icon: Wallet,     color: '#F59E0B', bg: '#FEF3C7', label: 'Cash'         },
  bank: { icon: Building2,  color: '#3B82F6', bg: '#EFF6FF', label: 'Bank Account'  },
  upi:  { icon: Smartphone, color: '#8B5CF6', bg: '#F5F3FF', label: 'UPI / Wallet'  }
}

function Accounts() {
  usePageTitle('Accounts')

  const { user } = useAuth()
  const { accounts, loading, refetch } = useAccounts()

  // Which modal is open
  const [showForm,    setShowForm]    = useState(false)   // Add modal
  const [editingAcc,  setEditingAcc]  = useState(null)    // Edit modal
  const [deletingAcc, setDeletingAcc] = useState(null)    // Delete confirm

  // ── Total balance across all accounts ──────────────────────────────────
  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0)

  // ── Summary per account type (for the 3 summary cards at the top) ──────
  const byType = Object.entries(ACCOUNT_CONFIG).map(([type, config]) => ({
    type,
    ...config,
    total: accounts.filter(a => a.type === type).reduce((s, a) => s + (a.balance || 0), 0),
    count: accounts.filter(a => a.type === type).length
  }))

  // ── Delete handler ──────────────────────────────────────────────────────
  const handleDelete = async () => {
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', deletingAcc.id)

    if (error) toast.error('Failed to delete account')
    else       { toast.success('Account deleted'); refetch() }

    setDeletingAcc(null)
  }

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={loadStyle}>
        <p style={{ color: '#9CA3AF' }}>Loading accounts...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>

      {/* ── Page header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Accounts</h1>
          <p style={styles.subtitle}>
            {accounts.length} account{accounts.length !== 1 ? 's' : ''}
            {' '}· Total: {formatCurrency(totalBalance)}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus size={18} /> Add Account
        </Button>
      </div>

      {/* ── 3 type summary cards ── */}
      <div style={styles.typeRow}>
        {byType.map(({ type, icon: Icon, color, bg, label, total, count }) => (
          <div key={type} style={{ ...styles.typeCard, background: bg }}>
            <div style={{ ...styles.typeIcon, background: color + '22' }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '4px' }}>
                {label}
              </p>
              <p style={{ fontSize: '20px', fontWeight: '700', color }}>
                {formatCurrency(total)}
              </p>
              <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>
                {count} account{count !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Account list or empty state ── */}
      {accounts.length === 0 ? (
        <EmptyState onAdd={() => setShowForm(true)} />
      ) : (
        <div style={styles.list}>
          {accounts.map(acc => {
            const cfg  = ACCOUNT_CONFIG[acc.type] || ACCOUNT_CONFIG.cash
            const Icon = cfg.icon

            return (
              <div key={acc.id} style={styles.card}>
                {/* Icon */}
                <div style={{ ...styles.cardIcon, background: cfg.bg }}>
                  <Icon size={24} color={cfg.color} />
                </div>

                {/* Name + type */}
                <div style={styles.cardInfo}>
                  <p style={styles.cardName}>{acc.name}</p>
                  <p style={styles.cardType}>{cfg.label}</p>
                </div>

                {/* Balance + edit/delete buttons */}
                <div style={styles.cardRight}>
                  <p style={{
                    ...styles.cardBalance,
                    color: (acc.balance || 0) >= 0 ? '#059669' : '#DC2626'
                  }}>
                    {formatCurrency(acc.balance || 0)}
                  </p>
                  <div style={styles.cardActions}>
                    <button
                      style={styles.iconBtn}
                      onClick={() => setEditingAcc(acc)}
                      title="Edit account"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      style={{ ...styles.iconBtn, color: '#EF4444' }}
                      onClick={() => setDeletingAcc(acc)}
                      title="Delete account"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Add modal ── */}
      {showForm && (
        <AccountForm
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); refetch() }}
          userId={user.id}
        />
      )}

      {/* ── Edit modal ── */}
      {editingAcc && (
        <AccountForm
          initialData={editingAcc}
          onClose={() => setEditingAcc(null)}
          onSaved={() => { setEditingAcc(null); refetch() }}
          userId={user.id}
        />
      )}

      {/* ── Delete confirmation ── */}
      {deletingAcc && (
        <ConfirmDialog
          message={`Delete "${deletingAcc.name}"? This won't delete your transactions.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingAcc(null)}
        />
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// AccountForm — used for BOTH adding and editing
// If initialData is passed → editing mode. Otherwise → adding mode.
// ─────────────────────────────────────────────────────────────────────────────
function AccountForm({ initialData = null, onClose, onSaved, userId }) {
  const isEditing = Boolean(initialData)

  const [form, setForm] = useState({
    name:    initialData?.name    || '',
    type:    initialData?.type    || 'bank',
    balance: initialData?.balance != null ? String(initialData.balance) : ''
  })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim())                          e.name    = 'Account name is required'
    if (form.balance === '' || isNaN(form.balance)) e.balance = 'Enter a valid balance'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    const payload = {
      name:    form.name.trim(),
      type:    form.type,
      balance: parseFloat(form.balance)
    }

    let error
    if (isEditing) {
      // Update existing row
      ;({ error } = await supabase
          .from('accounts')
          .update(payload)
          .eq('id', initialData.id))
    } else {
      // Insert new row
      ;({ error } = await supabase
          .from('accounts')
          .insert([{ ...payload, user_id: userId }]))
    }

    setLoading(false)

    if (error) { toast.error('Failed to save account'); return }
    toast.success(isEditing ? 'Account updated!' : 'Account added!')
    onSaved()
  }

  return (
    <div style={modal.backdrop} onClick={onClose}>
      <div style={modal.box} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={modal.header}>
          <h2 style={modal.title}>{isEditing ? 'Edit Account' : 'Add Account'}</h2>
          <button style={modal.closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={modal.form}>

          {/* Account type selector — 3 visual buttons */}
          <div>
            <label style={modal.label}>Account type</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {Object.entries(ACCOUNT_CONFIG).map(([type, cfg]) => {
                const Icon     = cfg.icon
                const isActive = form.type === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, type }))}
                    style={{
                      flex: 1, padding: '10px 8px',
                      border: `1.5px solid ${isActive ? cfg.color : '#E5E7EB'}`,
                      borderRadius: '10px',
                      background: isActive ? cfg.bg : '#F9FAFB',
                      cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                      color: isActive ? cfg.color : '#6B7280',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', gap: '6px',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Icon size={18} />
                    {cfg.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Account name */}
          <div>
            <label style={modal.label}>Account name</label>
            <input
              style={{
                ...modal.input,
                borderColor: errors.name ? '#EF4444' : '#E5E7EB'
              }}
              placeholder='e.g. "SBI Savings", "GPay", "Wallet"'
              value={form.name}
              onChange={e => {
                setForm(p => ({ ...p, name: e.target.value }))
                setErrors(p => ({ ...p, name: '' }))
              }}
            />
            {errors.name && <span style={modal.error}>{errors.name}</span>}
          </div>

          {/* Balance */}
          <div>
            <label style={modal.label}>
              {isEditing ? 'Current balance (₹)' : 'Opening balance (₹)'}
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              style={{
                ...modal.input,
                borderColor: errors.balance ? '#EF4444' : '#E5E7EB'
              }}
              value={form.balance}
              onChange={e => {
                setForm(p => ({ ...p, balance: e.target.value }))
                setErrors(p => ({ ...p, balance: '' }))
              }}
            />
            {errors.balance && <span style={modal.error}>{errors.balance}</span>}
            {!isEditing && (
              <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '6px' }}>
                This updates automatically when you add transactions
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {isEditing ? 'Save changes' : 'Add account'}
            </Button>
          </div>

        </form>
      </div>
    </div>
  )
}

// ── Empty state shown when user has no accounts yet ───────────────────────────
function EmptyState({ onAdd }) {
  return (
    <div style={styles.empty}>
      <Wallet size={52} color="#D1D5DB" />
      <h3 style={{ color: '#374151', marginTop: '16px', fontSize: '18px' }}>
        No accounts yet
      </h3>
      <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '6px', textAlign: 'center', maxWidth: '280px' }}>
        Add your cash, bank, and UPI accounts to track balances automatically
      </p>
      <button onClick={onAdd} style={styles.emptyBtn}>
        + Add your first account
      </button>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const loadStyle = {
  display: 'flex', alignItems: 'center',
  justifyContent: 'center', height: '100vh'
}

const styles = {
  page:        { padding: '32px', maxWidth: '900px', margin: '0 auto' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  title:       { fontSize: '28px', fontWeight: '700', color: '#111827' },
  subtitle:    { fontSize: '14px', color: '#9CA3AF', marginTop: '4px' },
  typeRow:     { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' },
  typeCard:    { borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' },
  typeIcon:    { borderRadius: '12px', padding: '12px', flexShrink: 0 },
  list:        { display: 'flex', flexDirection: 'column', gap: '12px' },
  card:        { background: '#FFFFFF', borderRadius: '16px', padding: '20px 24px', border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' },
  cardIcon:    { width: '52px', height: '52px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo:    { flex: 1 },
  cardName:    { fontSize: '16px', fontWeight: '700', color: '#111827' },
  cardType:    { fontSize: '13px', color: '#9CA3AF', marginTop: '3px' },
  cardRight:   { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' },
  cardBalance: { fontSize: '20px', fontWeight: '700' },
  cardActions: { display: 'flex', gap: '8px' },
  iconBtn:     { background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '7px', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center' },
  empty:       { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 20px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #F1F5F9' },
  emptyBtn:    { marginTop: '20px', padding: '12px 24px', background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }
}

const modal = {
  backdrop: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' },
  box:      { background: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 24px 0' },
  title:    { fontSize: '20px', fontWeight: '700', color: '#111827' },
  closeBtn: { background: '#F3F4F6', border: 'none', borderRadius: '8px', padding: '8px 12px', cursor: 'pointer', color: '#374151', fontSize: '16px' },
  form:     { display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px 24px' },
  label:    { fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '6px' },
  input:    { width: '100%', padding: '12px 16px', fontSize: '15px', border: '1.5px solid #E5E7EB', borderRadius: '10px', outline: 'none', background: '#FFFFFF', color: '#111827' },
  error:    { fontSize: '13px', color: '#EF4444', marginTop: '4px', display: 'block' }
}

export default Accounts