// src/components/common/Skeleton.jsx
// Shows a pulsing grey bar while content is loading — looks professional

function Skeleton({ width = '100%', height = '20px', borderRadius = '8px', style = {} }) {
  return (
    <div style={{
      width,
      height,
      borderRadius,
      background: 'linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%)',
      backgroundSize: '200% 100%',
      animation: 'skeleton-shimmer 1.5s infinite',
      ...style
    }} />
  )
}

// A skeleton shaped like a stat card
export function StatCardSkeleton() {
  return (
    <div style={{
      background: '#F8FAFC', borderRadius: '16px',
      padding: '20px', display: 'flex', gap: '16px', alignItems: 'center'
    }}>
      <Skeleton width="48px" height="48px" borderRadius="12px" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Skeleton width="60%" height="14px" />
        <Skeleton width="40%" height="24px" />
      </div>
    </div>
  )
}

// A skeleton shaped like a transaction row
export function TransactionSkeleton() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 20px', background: '#FFFFFF', borderRadius: '14px',
      border: '1px solid #F1F5F9', gap: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
        <Skeleton width="10px" height="10px" borderRadius="50%" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
          <Skeleton width="35%" height="14px" />
          <Skeleton width="20%" height="12px" />
        </div>
      </div>
      <Skeleton width="80px" height="20px" />
    </div>
  )
}

// Inject the shimmer animation into the page (runs once when this file loads)
const shimmerStyle = document.createElement('style')
shimmerStyle.textContent = `
  @keyframes skeleton-shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
`
document.head.appendChild(shimmerStyle)

export default Skeleton