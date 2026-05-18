// src/components/common/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Wraps any page that requires login
// Usage: <ProtectedRoute><Dashboard /></ProtectedRoute>
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  // Still checking auth state — show nothing (AuthProvider handles this)
  if (loading) return null

  // Not logged in — redirect to login page
  if (!user) return <Navigate to="/login" replace />

  // Logged in — render the actual page
  return children
}

export default ProtectedRoute                                                       