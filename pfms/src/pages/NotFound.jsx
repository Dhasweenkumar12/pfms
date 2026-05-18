// src/pages/NotFound.jsx
import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

function NotFound() {
  usePageTitle('Page Not Found')

  return (
    <div style={styles.page}>
      <div style={styles.content}>
        <div style={styles.code}>404</div>
        <h1 style={styles.title}>Page not found</h1>
        <p style={styles.sub}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" style={styles.btn}>
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#F8FAFC'
  },
  content: { textAlign: 'center', padding: '40px 20px' },
  code:    { fontSize: '96px', fontWeight: '800', color: '#E5E7EB', lineHeight: 1 },
  title:   { fontSize: '28px', fontWeight: '700', color: '#111827', marginTop: '16px' },
  sub:     { fontSize: '15px', color: '#6B7280', marginTop: '8px', marginBottom: '32px' },
  btn: {
    display: 'inline-block', padding: '14px 28px',
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    color: '#FFFFFF', borderRadius: '12px',
    fontWeight: '600', fontSize: '15px'
  }
}

export default NotFound