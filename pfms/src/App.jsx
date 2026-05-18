// src/App.jsx — Final complete version
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster }      from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute   from './components/common/ProtectedRoute'
import AppLayout        from './components/layout/AppLayout'

// All pages
import Login        from './pages/Login'
import Signup       from './pages/Signup'
import Dashboard    from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Analytics    from './pages/Analytics'
import Budget       from './pages/Budget'
import Accounts     from './pages/Accounts'
import Reports      from './pages/Reports'
import NotFound     from './pages/NotFound'

// PrivatePage wraps any protected page with auth check + sidebar layout
// If not logged in → redirected to /login automatically
function PrivatePage({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>
        {children}
      </AppLayout>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        {/* Global toast notification system */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '10px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px'
            }
          }}
        />

        <Routes>
          {/* Public routes — no login needed */}
          <Route path="/login"  element={<Login />}  />
          <Route path="/signup" element={<Signup />} />

          {/* Protected routes — must be logged in */}
          <Route path="/dashboard"    element={<PrivatePage><Dashboard /></PrivatePage>}    />
          <Route path="/transactions" element={<PrivatePage><Transactions /></PrivatePage>} />
          <Route path="/analytics"    element={<PrivatePage><Analytics /></PrivatePage>}    />
          <Route path="/budget"       element={<PrivatePage><Budget /></PrivatePage>}       />
          <Route path="/accounts"     element={<PrivatePage><Accounts /></PrivatePage>}     />
          <Route path="/reports"      element={<PrivatePage><Reports /></PrivatePage>}      />

          {/* "/" goes to dashboard (which redirects to login if not logged in) */}
          <Route path="/"  element={<Navigate to="/dashboard" replace />} />

          {/* Any unknown URL shows the 404 page */}
          <Route path="*"  element={<NotFound />} />
        </Routes>

      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
