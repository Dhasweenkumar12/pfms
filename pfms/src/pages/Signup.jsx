// src/pages/Signup.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'
import Input from '../components/common/Input'
import Button from '../components/common/Button'

function Signup() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.fullName.trim())    newErrors.fullName = 'Full name is required'
    if (!formData.email)              newErrors.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email))
                                      newErrors.email    = 'Enter a valid email'
    if (!formData.password)           newErrors.password = 'Password is required'
    else if (formData.password.length < 6)
                                      newErrors.password = 'Minimum 6 characters'
    if (formData.password !== formData.confirmPassword)
                                      newErrors.confirmPassword = 'Passwords do not match'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email:    formData.email,
      password: formData.password,
      options: {
        data: { full_name: formData.fullName }  // store name in user metadata
      }
    })
    setLoading(false)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Account created! Please check your email to confirm.')
      navigate('/login')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <div style={styles.brand}>
          <div style={styles.logoCircle}>
            <TrendingUp size={28} color="#FFFFFF" />
          </div>
          <h1 style={styles.brandName}>PFMS</h1>
          <p style={styles.brandTagline}>Personal Finance Manager</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.title}>Create your account</h2>
          <p style={styles.subtitle}>Start managing your finances today</p>

          <Input
            label="Full name"
            type="text"
            name="fullName"
            placeholder="Ravi Kumar"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
            icon={User}
          />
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
            placeholder="Min. 6 characters"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
          />
          <Input
            label="Confirm password"
            type="password"
            name="confirmPassword"
            placeholder="Repeat your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            icon={Lock}
          />

          <Button type="submit" fullWidth loading={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <p style={styles.switchText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>

      </div>
    </div>
  )
}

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
    marginBottom: '24px',
    gap: '8px'
  },
  logoCircle: {
    width: '60px', height: '60px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  brandName:    { fontSize: '24px', fontWeight: '700', color: '#1E1B4B', letterSpacing: '2px' },
  brandTagline: { fontSize: '13px', color: '#6B7280' },
  form:         { display: 'flex', flexDirection: 'column', gap: '14px' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#111827' },
  subtitle:     { fontSize: '14px', color: '#6B7280', marginTop: '-6px' },
  switchText:   { textAlign: 'center', fontSize: '14px', color: '#6B7280', marginTop: '20px' },
  link:         { color: '#6366F1', fontWeight: '600' }
}

export default Signup