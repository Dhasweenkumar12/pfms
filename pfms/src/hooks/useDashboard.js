// src/hooks/useDashboard.js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCurrentMonth, getCurrentYear } from '../utils/formatters'

export function useDashboard() {
  const { user } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const currentMonth = getCurrentMonth()
    const currentYear  = getCurrentYear()

    // Build date range for current month  e.g. "2024-06-01" to "2024-06-30"
    const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`
    const monthEnd   = new Date(currentYear, currentMonth, 0)
                         .toISOString().split('T')[0]   // last day of month

    // Run all queries in parallel — much faster than sequential awaits
    const [txResult, accountResult, recentResult] = await Promise.all([
      // All transactions this month
      supabase
        .from('transactions')
        .select('type, amount, category, date')
        .eq('user_id', user.id)
        .gte('date', monthStart)
        .lte('date', monthEnd),

      // All accounts with balances
      supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user.id),

      // Last 5 transactions (all time) for "Recent" list
      supabase
        .from('transactions')
        .select('*, accounts(name, type)')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(5)
    ])

    const monthlyTx  = txResult.data     || []
    const accounts   = accountResult.data || []
    const recentTx   = recentResult.data  || []

    // ── Compute summary numbers ──────────────────────────────────────────
    const monthlyIncome  = monthlyTx
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)

    const monthlyExpense = monthlyTx
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)

    const totalBalance   = accounts
      .reduce((sum, a) => sum + (a.balance || 0), 0)

    const savingsRate    = monthlyIncome > 0
      ? ((monthlyIncome - monthlyExpense) / monthlyIncome * 100).toFixed(1)
      : 0

    // ── Category breakdown for pie chart ────────────────────────────────
    const categoryMap = {}
    monthlyTx
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount
      })

    // ── Last 6 months data for bar chart ────────────────────────────────
    const monthlyTrends = await fetchSixMonthTrends(user.id)

    setData({
      monthlyIncome,
      monthlyExpense,
      totalBalance,
      savingsRate,
      categoryBreakdown: categoryMap,
      accounts,
      recentTransactions: recentTx,
      monthlyTrends
    })

    setLoading(false)
  }, [user])

  useEffect(() => { fetchDashboardData() }, [fetchDashboardData])

  return { data, loading, refetch: fetchDashboardData }
}

// Fetch income + expense totals for the last 6 months
async function fetchSixMonthTrends(userId) {
  const months = []

  for (let i = 5; i >= 0; i--) {
    const d     = new Date()
    d.setMonth(d.getMonth() - i)
    const year  = d.getFullYear()
    const month = d.getMonth() + 1
    const start = `${year}-${String(month).padStart(2, '0')}-01`
    const end   = new Date(year, month, 0).toISOString().split('T')[0]

    months.push({
      label: d.toLocaleString('default', { month: 'short' }),
      start,
      end,
      year,
      month
    })
  }

  // Fetch all 6 months in one query (more efficient than 6 separate calls)
  const { data } = await supabase
    .from('transactions')
    .select('type, amount, date')
    .eq('user_id', userId)
    .gte('date', months[0].start)
    .lte('date', months[5].end)

  // Group into months
  return months.map(m => {
    const txInMonth = (data || []).filter(t => t.date >= m.start && t.date <= m.end)
    return {
      label:   m.label,
      income:  txInMonth.filter(t => t.type === 'income') .reduce((s, t) => s + t.amount, 0),
      expense: txInMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    }
  })
}