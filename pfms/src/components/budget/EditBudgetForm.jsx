// src/components/budget/EditBudgetForm.jsx
import { useState } from 'react'
import { X } from 'lucide-react'
import Button from '../common/Button'
import { formatCurrency } from '../../utils/formatters'

function EditBudgetForm({ budget, onSubmit, onClose }) {
  const [limit,   setLimit]   = useState(String(budget.monthly_limit))
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!limit || isNaN(limit) || Number(limit) <= 0) {
      setError('Enter a valid positive amount')
      return
    }
    setLoading(true)
    await onSubmit(budget.category, parseFloat(limit))
    setLoading(false)
  }

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Edit Budget</h2>
            <p style={styles.sub}>Category: <strong>{budget.category}</strong></p>
          </div>
          <button style={styles.closeBtn} onClick={onClose}><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Current spend info */}
          <div style={styles.infoBox}>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Already spent this month</span>
              <span style={{ fontWeight:'700', color:'#DC2626' }}>
                {formatCurrency(budget.spent)}
              </span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Current limit</span>
              <span style={{ fontWeight:'600', color:'#374151' }}>
                {formatCurrency(budget.monthly_limit)}
              </span>
            </div>
          </div>

          <div>
            <label style={styles.label}>New monthly limit (₹)</label>
            <input
              type="number"
              value={limit}
              min="1"
              step="0.01"
              onChange={e => { setLimit(e.target.value); setError('') }}
              style={{ ...styles.input, borderColor: error ? '#EF4444' : '#E5E7EB' }}
              autoFocus
            />
            {error && <span style={styles.error}>{error}</span>}

            {/* Helpful hint if new limit is below current spend */}
            {Number(limit) > 0 && Number(limit) < budget.spent && (
              <p style={styles.warn}>
                ⚠️ This limit is below your current spending of {formatCurrency(budget.spent)}
              </p>
            )}
          </div>

          <div style={styles.actions}>
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save changes</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  backdrop: { position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:'20px' },
  modal:    { background:'#FFFFFF', borderRadius:'20px', width:'100%', maxWidth:'400px', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' },
  header:   { display:'flex', justifyContent:'space-between', alignItems:'flex-start', padding:'24px 24px 0' },
  title:    { fontSize:'20px', fontWeight:'700', color:'#111827' },
  sub:      { fontSize:'13px', color:'#6B7280', marginTop:'4px' },
  closeBtn: { background:'#F3F4F6', border:'none', borderRadius:'8px', padding:'8px', cursor:'pointer', color:'#374151', display:'flex' },
  form:     { display:'flex', flexDirection:'column', gap:'16px', padding:'20px 24px 24px' },
  label:    { fontSize:'14px', fontWeight:'500', color:'#374151', display:'block', marginBottom:'6px' },
  infoBox:  { background:'#F8FAFC', borderRadius:'12px', padding:'14px 16px', display:'flex', flexDirection:'column', gap:'8px' },
  infoRow:  { display:'flex', justifyContent:'space-between', alignItems:'center' },
  infoLabel:{ fontSize:'13px', color:'#6B7280' },
  input:    { width:'100%', padding:'12px 16px', fontSize:'15px', border:'1.5px solid #E5E7EB', borderRadius:'10px', outline:'none', background:'#FFFFFF', color:'#111827' },
  error:    { fontSize:'13px', color:'#EF4444', marginTop:'4px', display:'block' },
  warn:     { fontSize:'13px', color:'#D97706', marginTop:'6px', background:'#FFFBEB', padding:'8px 12px', borderRadius:'8px' },
  actions:  { display:'flex', gap:'12px', justifyContent:'flex-end' }
}

export default EditBudgetForm