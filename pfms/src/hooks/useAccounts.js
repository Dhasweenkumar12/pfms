// src/hooks/useAccounts.js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export function useAccounts() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [loading,  setLoading]  = useState(true)

  // Fetch all accounts for the logged-in user
  const fetchAccounts = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', user.id)       // RLS also enforces this, but be explicit
      .order('created_at', { ascending: true })

    if (error) toast.error('Failed to load accounts')
    else setAccounts(data || [])

    setLoading(false)
  }, [user])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  // Add a new account
  const addAccount = async (accountData) => {
    const { data, error } = await supabase
      .from('accounts')
      .insert([{ ...accountData, user_id: user.id }])
      .select()
      .single()

    if (error) { toast.error('Failed to add account'); return null }
    setAccounts(prev => [...prev, data])
    toast.success('Account added!')
    return data
  }

  // Calculate total balance across all accounts
  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)

  return { accounts, loading, addAccount, refetch: fetchAccounts, totalBalance }
}