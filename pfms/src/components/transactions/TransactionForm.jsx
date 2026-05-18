// src/components/transactions/TransactionForm.jsx
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES } from '../../utils/constants'
import { useAccounts } from '../../hooks/useAccounts'
import Button from '../common/Button'
import Input  from '../common/Input'

// Initial blank form
const emptyForm = {
  type:        'expense',
  amount:      '',
  category:    '',
  description: '',
  date:        new Date().toISOString().split('T')[0],  // today's date
  account_id:  ''
}

function TransactionForm({ onSubmit, onClose, initialData = null }) {
  const { accounts } = useAccounts()
  const isEditing = Boolean(initialData)              // true if editing

  const [formData, setFormData] = useState(emptyForm)
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        type:        initialData.type,
        amount:      String(initialData.amount),
        category:    initialData.category,
        description: initialData.description || '',
        date:        initialData.date,
        account_id:  initialData.account_id || ''
      })
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!formData.amount || isNaN(formData.amount) || Number(formData.amount) <= 0)
      e.amount   = 'Enter a valid positive amount'
    if (!formData.category)
      e.category = 'Please select a category'
    if (!formData.date)
      e.date     = 'Please select a date'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    const payload = {
      ...formData,
      amount:     parseFloat(formData.amount),
      account_id: formData.account_id || null
    }
    await onSubmit(payload)
    setLoading(false)
  }

  return (
    // Backdrop — clicking it closes the modal
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Income / Expense Toggle */}
          <div>
            <label style={styles.label}>Transaction type</label>
            <div style={styles.typeToggle}>
              {['income', 'expense'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: t }))}
                  style={{
                    ...styles.typeBtn,
                    ...(formData.type === t
                      ? (t === 'income' ? styles.typeBtnActiveIncome : styles.typeBtnActiveExpense)
                      : {})
                  }}
                >
                  {t === 'income' ? '↑ Income' : '↓ Expense'}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <Input
            label="Amount (₹)"
            type="number"
            name="amount"
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
            error={errors.amount}
            min="0"
            step="0.01"
          />

          {/* Category */}
          <div>
            <label style={styles.label}>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              style={{
                ...styles.select,
                borderColor: errors.category ? '#EF4444' : '#E5E7EB'
              }}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && (
              <span style={styles.errorText}>{errors.category}</span>
            )}
          </div>

          {/* Account */}
          <div>
            <label style={styles.label}>Account <span style={{color:'#9CA3AF'}}>(optional)</span></label>
            <select
              name="account_id"
              value={formData.account_id}
              onChange={handleChange}
              style={styles.select}
            >
              <option value="">No specific account</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.type})
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <Input
            label="Description"
            type="text"
            name="description"
            placeholder="What was this for?"
            value={formData.description}
            onChange={handleChange}
          />

          {/* Date */}
          <Input
            label="Date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            error={errors.date}
          />

          {/* Actions */}
          <div style={styles.actions}>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {loading
                ? (isEditing ? 'Saving...' : 'Adding...')
                : (isEditing ? 'Save changes' : 'Add transaction')
              }
            </Button>
          </div>

        </form>
      </div>
    </div>
  )
}

const styles = {
  backdrop: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: '20px'
  },
  modal: {
    background: '#FFFFFF',
    borderRadius: '20px',
    width: '100%', maxWidth: '480px',
    maxHeight: '90vh', overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '24px 24px 0'
  },
  title: { fontSize: '20px', fontWeight: '700', color: '#111827' },
  closeBtn: {
    background: '#F3F4F6', border: 'none', borderRadius: '8px',
    padding: '8px', cursor: 'pointer', color: '#374151',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px 24px 24px' },
  label: { fontSize: '14px', fontWeight: '500', color: '#374151', display: 'block', marginBottom: '6px' },
  typeToggle: { display: 'flex', gap: '8px' },
  typeBtn: {
    flex: 1, padding: '10px', border: '1.5px solid #E5E7EB',
    borderRadius: '10px', background: '#F9FAFB',
    fontSize: '14px', fontWeight: '500', cursor: 'pointer',
    color: '#6B7280', transition: 'all 0.2s'
  },
  typeBtnActiveIncome:  { background: '#ECFDF5', borderColor: '#10B981', color: '#065F46' },
  typeBtnActiveExpense: { background: '#FEF2F2', borderColor: '#EF4444', color: '#991B1B' },
  select: {
    width: '100%', padding: '12px 16px', fontSize: '15px',
    border: '1.5px solid #E5E7EB', borderRadius: '10px',
    outline: 'none', background: '#FFFFFF', color: '#111827', cursor: 'pointer'
  },
  errorText: { fontSize: '13px', color: '#EF4444', marginTop: '4px', display: 'block' },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }
}

export default TransactionForm