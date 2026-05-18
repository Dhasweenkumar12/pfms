// src/components/budget/BudgetForm.jsx
import { useState } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES } from '../../utils/constants'
import Button from '../common/Button'

function BudgetForm({ onSubmit, onClose, existingCategories = [] }) {
  const [category, setCategory] = useState('')
  const [limit,    setLimit]    = useState('')
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)

  // Only show categories that don't already have a budget this month
  const availableCategories = CATEGORIES.filter(
    c => !existingCategories.includes(c)
  )

  const validate = () => {
    const e = {}
    if (!category)                              e.category = 'Please select a category'
    if (!limit || isNaN(limit) || Number(limit) <= 0)
                                                e.limit    = 'Enter a valid amount'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    await onSubmit(category, parseFloat(limit))
    setLoading(false)
  }

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>Set Budget Limit</h2>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Category selector */}
          <div>
            <label style={styles.label}>Category</label>
            {availableCategories.length === 0 ? (
              <p style={styles.noMore}>
                All categories already have budgets this month! Edit existing ones instead.
              </p>
            ) : (
              <select
                value={category}
                onChange={e => { setCategory(e.target.value); setErrors(p => ({...p, category:''})) }}
                style={{ ...styles.select, borderColor: errors.category ? '#EF4444' : '#E5E7EB' }}
              >
                <option value="">Select a category</option>
                {availableCategories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
            {errors.category && <span style={styles.error}>{errors.category}</span>}
          </div>

          {/* Monthly limit input */}
          <div>
            <label style={styles.label}>Monthly limit (₹)</label>
            <input
              type="number"
              placeholder="e.g. 5000"
              value={limit}
              min="1"
              step="0.01"
              onChange={e => { setLimit(e.target.value); setErrors(p => ({...p, limit:''})) }}
              style={{ ...styles.input, borderColor: errors.limit ? '#EF4444' : '#E5E7EB' }}
            />
            {errors.limit && <span style={styles.error}>{errors.limit}</span>}
          </div>

          <div style={styles.actions}>
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading} disabled={availableCategories.length === 0}>
              Set budget
            </Button>
          </div>

        </form>
      </div>
    </div>
  )
}

const styles = {
  backdrop: {
    position:'fixed', inset:0, background:'rgba(0,0,0,0.45)',
    display:'flex', alignItems:'center', justifyContent:'center',
    zIndex:1000, padding:'20px'
  },
  modal: {
    background:'#FFFFFF', borderRadius:'20px',
    width:'100%', maxWidth:'420px',
    boxShadow:'0 20px 60px rgba(0,0,0,0.2)'
  },
  header:   { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'24px 24px 0' },
  title:    { fontSize:'20px', fontWeight:'700', color:'#111827' },
  closeBtn: { background:'#F3F4F6', border:'none', borderRadius:'8px', padding:'8px', cursor:'pointer', color:'#374151', display:'flex' },
  form:     { display:'flex', flexDirection:'column', gap:'16px', padding:'20px 24px 24px' },
  label:    { fontSize:'14px', fontWeight:'500', color:'#374151', display:'block', marginBottom:'6px' },
  select:   { width:'100%', padding:'12px 16px', fontSize:'15px', border:'1.5px solid #E5E7EB', borderRadius:'10px', outline:'none', background:'#FFFFFF', color:'#111827', cursor:'pointer' },
  input:    { width:'100%', padding:'12px 16px', fontSize:'15px', border:'1.5px solid #E5E7EB', borderRadius:'10px', outline:'none', background:'#FFFFFF', color:'#111827' },
  error:    { fontSize:'13px', color:'#EF4444', marginTop:'4px', display:'block' },
  noMore:   { fontSize:'14px', color:'#6B7280', padding:'12px', background:'#F9FAFB', borderRadius:'10px' },
  actions:  { display:'flex', gap:'12px', justifyContent:'flex-end', marginTop:'8px' }
}

export default BudgetForm