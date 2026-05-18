// src/components/common/ConfirmDialog.jsx
import Button from './Button'

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={styles.backdrop} onClick={onCancel}>
      <div style={styles.dialog} onClick={e => e.stopPropagation()}>
        <h3 style={styles.title}>Are you sure?</h3>
        <p style={styles.message}>{message}</p>
        <div style={styles.actions}>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="danger"    onClick={onConfirm}>Delete</Button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  backdrop: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1100, padding: '20px'
  },
  dialog: {
    background: '#FFFFFF', borderRadius: '16px',
    padding: '28px', maxWidth: '380px', width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
  },
  title:   { fontSize: '18px', fontWeight: '700', color: '#111827', marginBottom: '8px' },
  message: { fontSize: '14px', color: '#6B7280', marginBottom: '24px' },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end' }
}

export default ConfirmDialog