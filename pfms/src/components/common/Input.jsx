// src/components/common/Input.jsx

function Input({ label, error, icon: Icon, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {/* Label above the input */}
      {label && (
        <label style={{
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151'
        }}>
          {label}
        </label>
      )}

      {/* Input wrapper (handles optional icon) */}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={18}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#9CA3AF'
            }}
          />
        )}
        <input
          style={{
            width: '100%',
            padding: Icon ? '12px 12px 12px 40px' : '12px 16px',
            fontSize: '15px',
            border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
            borderRadius: '10px',
            outline: 'none',
            transition: 'border-color 0.2s',
            backgroundColor: '#FFFFFF',
            color: '#111827'
          }}
          onFocus={e  => e.target.style.borderColor = '#6366F1'}
          onBlur={e   => e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB'}
          {...props}
        />
      </div>

      {/* Error message below input */}
      {error && (
        <span style={{ fontSize: '13px', color: '#EF4444' }}>
          {error}
        </span>
      )}
    </div>
  )
}

export default Input