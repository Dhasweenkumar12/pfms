// src/hooks/useBudget.js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCurrentMonth, getCurrentYear } from '../utils/formatters'
import toast from 'react-hot-toast'

export function useBudget(month = getCurrentMonth(), year = getCurrentYear()) {
  const { user } = useAuth()

  const [budgets,  setBudgets]  = useState([])   // budget limits set by user
  const [spending, setSpending] = useState({})   // actual spending per category
  const [loading,  setLoading]  = useState(true)

  const fetchBudgetData = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const monthStart = `${year}-${String(month).padStart(2, '0')}-01`
    const monthEnd   = new Date(year, month, 0).toISOString().split('T')[0]

    // Fetch budgets + actual spending in parallel
    const [budgetResult, txResult] = await Promise.all([
      supabase
        .from('budgets')
        .select('*')
        .eq('user_id', user.id)
        .eq('month', month)
        .eq('year',  year),

      supabase
        .from('transactions')
        .select('category, amount')
        .eq('user_id', user.id)
        .eq('type', 'expense')           // only expenses count against budgets
        .gte('date', monthStart)
        .lte('date', monthEnd)
    ])

    setBudgets(budgetResult.data || [])

    // Build a map: { "Food & Dining": 3200, "Transport": 800, ... }
    const spendMap = {}
    ;(txResult.data || []).forEach(tx => {
      spendMap[tx.category] = (spendMap[tx.category] || 0) + tx.amount
    })
    setSpending(spendMap)

    setLoading(false)
  }, [user, month, year])

  useEffect(() => { fetchBudgetData() }, [fetchBudgetData])

  // ── Set or update a budget ───────────────────────────────────────────────
  // Uses upsert: inserts if new, updates if exists (based on unique constraint)
  const setBudget = async (category, monthlyLimit) => {
    const { data, error } = await supabase
      .from('budgets')
      .upsert(
        { user_id: user.id, category, monthly_limit: monthlyLimit, month, year },
        { onConflict: 'user_id,category,month,year' }   // matches our UNIQUE constraint
      )
      .select()
      .single()

    if (error) { toast.error('Failed to save budget'); return false }

    // Update local state without refetching
    setBudgets(prev => {
      const exists = prev.find(b => b.category === category)
      if (exists) return prev.map(b => b.category === category ? data : b)
      return [...prev, data]
    })

    toast.success(`Budget set for ${category}`)
    return true
  }

  // ── Delete a budget ──────────────────────────────────────────────────────
  const deleteBudget = async (budgetId) => {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', budgetId)

    if (error) { toast.error('Failed to delete budget'); return false }

    setBudgets(prev => prev.filter(b => b.id !== budgetId))
    toast.success('Budget removed')
    return true
  }

  // ── Computed: merge budgets with actual spending ──────────────────────────
  // Returns an array of objects ready for the UI to consume
  const budgetSummary = budgets.map(b => {
    const spent      = spending[b.category] || 0
    const limit      = b.monthly_limit
    const remaining  = limit - spent
    const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
    const isOver     = spent > limit
    const isWarning  = !isOver && percentage >= 80   // 80-99% = warning

    return {
      ...b,
      spent,
      remaining,
      percentage,
      isOver,
      isWarning
    }
  })

  // Overall stats
  const totalBudgeted = budgets.reduce((s, b) => s + b.monthly_limit, 0)
  const totalSpent    = budgets.reduce((s, b) => s + (spending[b.category] || 0), 0)
  const overBudgetCount = budgetSummary.filter(b => b.isOver).length

  return {
    budgets,
    budgetSummary,
    spending,
    loading,
    setBudget,
    deleteBudget,
    refetch: fetchBudgetData,
    stats: { totalBudgeted, totalSpent, overBudgetCount }
  }
}