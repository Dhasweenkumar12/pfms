// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// 1. Create the context object
const AuthContext = createContext(null)

// 2. Provider component — wraps your entire app
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)   // current logged-in user
  const [loading, setLoading] = useState(true)   // true while we check session

  useEffect(() => {
    // Check if there's already a session when the app loads
    // (e.g. user refreshed the page — they're still logged in)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for login / logout events in real time
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    // Cleanup listener when component unmounts
    return () => subscription.unsubscribe()
  }, [])

  const value = {
    user,           // the user object (null if logged out)
    loading,        // are we still checking?
    signOut: () => supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render children until we know the auth state */}
      {!loading && children}
    </AuthContext.Provider>
  )
}

// 3. Custom hook — makes using context clean: const { user } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}