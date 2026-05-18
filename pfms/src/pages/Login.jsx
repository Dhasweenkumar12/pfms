// src/pages/Login.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'
import Input from '../components/common/Input'
import Button from '../components/common/Button'

function Login() {
  const navigate = useNavigate()

  // Form state
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors,   setErrors]   = useState({})
  const [loading,  setLoading]  = useState(false)

  // Update a single field in formData
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear the error for this field as user types
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  // Validate before submitting
  const validate = () => {
    const newErrors = {}
    if (!formData.email)              newErrors.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email))
                                      newErrors.email    = 'Enter a valid email'
    if (!formData.password)           newErrors.password = 'Password is required'
    else if (formData.password.length < 6)
                                      newErrors.password = 'Minimum 6 characters'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()                         // prevent page reload
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email:    formData.email,
      password: formData.password
    })
    setLoading(false)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Welcome back!')
      navigate('/dashboard')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* Logo / Brand */}
        <div style={styles.brand}>
          <div style={styles.logoCircle}>
            <TrendingUp size={28} color="#FFFFFF" />
          </div>
          <h1 style={styles.brandName}>PFMS</h1>
          <p style={styles.brandTagline}>Personal Finance Manager</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.title}>Welcome back</h2>
          <p style={styles.subtitle}>Sign in to your account</p>

          <Input
            label="Email address"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
          />

          <Button type="submit" fullWidth loading={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        {/* Switch to Signup */}
        <p style={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/signup" style={styles.link}>Create one free</Link>
        </p>

      </div>
    </div>
  )
}

// Styles object — keeps JSX clean
const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 100%)',
    padding: '20px'
  },
  card: {
    background: '#FFFFFF',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 4px 24px rgba(99,102,241,0.12)'
  },
  brand: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '32px',
    gap: '8px'
  },
  logoCircle: {
    width: '60px',
    height: '60px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  brandName: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1E1B4B',
    letterSpacing: '2px'
  },
  brandTagline: {
    fontSize: '13px',
    color: '#6B7280'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  title: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111827'
  },
  subtitle: {
    fontSize: '14px',
    color: '#6B7280',
    marginTop: '-8px'
  },
  switchText: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#6B7280',
    marginTop: '24px'
  },
  link: {
    color: '#6366F1',
    fontWeight: '600'
  }
}

export default Login