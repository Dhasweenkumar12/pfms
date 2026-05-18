// src/components/common/Button.jsx

const variants = {
  primary: {
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    color: '#FFFFFF',
    border: 'none'
  },
  secondary: {
    background: 'transparent',
    color: '#6366F1',
    border: '1.5px solid #6366F1'
  },
  danger: {
    background: '#FEE2E2',
    color: '#DC2626',
    border: '1.5px solid #FECACA'
  }
}

function Button({ children, variant = 'primary', loading = false, fullWidth = false, ...props }) {
  const style = variants[variant]

  return (
    <button
      disabled={loading || props.disabled}
      style={{
        ...style,
        width: fullWidth ? '100%' : 'auto',
        padding: '12px 24px',
        fontSize: '15px',
        fontWeight: '600',
        borderRadius: '10px',
        cursor: loading ? 'not-allowed' : 'pointer',
        opacity: loading ? 0.7 : 1,
        transition: 'opacity 0.2s, transform 0.1s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px'
      }}
      onMouseEnter={e => { if (!loading) e.target.style.opacity = '0.9' }}
      onMouseLeave={e => { e.target.style.opacity = '1' }}
      {...props}
    >
      {/* Spinner shown when loading */}
      {loading && (
        <span style={{
          width: '16px', height: '16px',
          border: '2px solid rgba(255,255,255,0.4)',
          borderTopColor: '#fff',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
          display: 'inline-block'
        }} />
      )}
      {children}
    </button>
  )
}

export default Button