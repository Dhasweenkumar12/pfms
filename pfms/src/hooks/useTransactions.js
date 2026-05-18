// src/hooks/useTransactions.js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export function useTransactions(filters = {}) {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [loading,      setLoading]      = useState(true)

  const fetchTransactions = useCallback(async () => {
    if (!user) return
    setLoading(true)

    // Start building the query
    let query = supabase
      .from('transactions')
      .select(`
        *,
        accounts ( id, name, type )
      `)                                          // join with accounts table
      .eq('user_id', user.id)
      .order('date', { ascending: false })        // newest first

    // Apply optional filters (used in Phase 6)
    if (filters.type)       query = query.eq('type', filters.type)
    if (filters.category)   query = query.eq('category', filters.category)
    if (filters.account_id) query = query.eq('account_id', filters.account_id)
    if (filters.dateFrom)   query = query.gte('date', filters.dateFrom)
    if (filters.dateTo)     query = query.lte('date', filters.dateTo)
    if (filters.search) {
      query = query.ilike('description', `%${filters.search}%`)
    }

    const { data, error } = await query

    if (error) toast.error('Failed to load transactions')
    else setTransactions(data || [])

    setLoading(false)
  }, [user, JSON.stringify(filters)])             // re-fetch when filters change

  useEffect(() => { fetchTransactions() }, [fetchTransactions])

  // ── ADD ──────────────────────────────────────────────────────────────────
  const addTransaction = async (txData) => {
    const { data, error } = await supabase
      .from('transactions')
      .insert([{ ...txData, user_id: user.id }])
      .select(`*, accounts(id, name, type)`)
      .single()

    if (error) { toast.error('Failed to add transaction'); return false }

    // Update account balance in the database
    await adjustAccountBalance(txData.account_id, txData.amount, txData.type, 'add')

    setTransactions(prev => [data, ...prev])
    toast.success('Transaction added!')
    return true
  }

  // ── EDIT ─────────────────────────────────────────────────────────────────
  const updateTransaction = async (id, txData, originalTx) => {
    const { data, error } = await supabase
      .from('transactions')
      .update(txData)
      .eq('id', id)
      .select(`*, accounts(id, name, type)`)
      .single()

    if (error) { toast.error('Failed to update transaction'); return false }

    // Reverse the old transaction's effect, then apply the new one
    if (originalTx.account_id) {
      await adjustAccountBalance(originalTx.account_id, originalTx.amount, originalTx.type, 'reverse')
    }
    if (txData.account_id) {
      await adjustAccountBalance(txData.account_id, txData.amount, txData.type, 'add')
    }

    setTransactions(prev => prev.map(t => t.id === id ? data : t))
    toast.success('Transaction updated!')
    return true
  }

  // ── DELETE ────────────────────────────────────────────────────────────────
  const deleteTransaction = async (transaction) => {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transaction.id)

    if (error) { toast.error('Failed to delete transaction'); return false }

    // Reverse the balance effect
    if (transaction.account_id) {
      await adjustAccountBalance(transaction.account_id, transaction.amount, transaction.type, 'reverse')
    }

    setTransactions(prev => prev.filter(t => t.id !== transaction.id))
    toast.success('Transaction deleted!')
    return true
  }

  // ── HELPER: adjust account balance ───────────────────────────────────────
  // When income is added → balance goes up
  // When expense is added → balance goes down
  // 'reverse' does the opposite (for edit/delete)
  const adjustAccountBalance = async (accountId, amount, type, operation) => {
    if (!accountId) return

    // Get current balance first
    const { data: account } = await supabase
      .from('accounts')
      .select('balance')
      .eq('id', accountId)
      .single()

    if (!account) return

    let delta = parseFloat(amount)
    if (type === 'expense') delta = -delta          // expenses reduce balance
    if (operation === 'reverse') delta = -delta     // reversals flip the sign

    await supabase
      .from('accounts')
      .update({ balance: account.balance + delta })
      .eq('id', accountId)
  }

  // ── COMPUTED STATS ────────────────────────────────────────────────────────
  const stats = {
    totalIncome:  transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0),

    totalExpense: transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),

    balance: transactions.reduce((sum, t) =>
      t.type === 'income' ? sum + t.amount : sum - t.amount, 0
    )
  }

  return {
    transactions,
    loading,
    stats,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refetch: fetchTransactions
  }
}   