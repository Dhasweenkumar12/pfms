// src/hooks/useFilters.js
import { useState, useCallback } from 'react'

const defaultFilters = {
  search:     '',
  type:       '',        // 'income' | 'expense' | ''
  category:   '',
  account_id: '',
  dateFrom:   '',
  dateTo:     ''
}

export function useFilters() {
  const [filters, setFilters] = useState(defaultFilters)

  // Update a single filter key
  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  // Remove one filter (reset to default)
  const clearFilter = useCallback((key) => {
    setFilters(prev => ({ ...prev, [key]: defaultFilters[key] }))
  }, [])

  // Reset everything
  const clearAll = useCallback(() => {
    setFilters(defaultFilters)
  }, [])

  // Count how many filters are active (non-empty)
  const activeCount = Object.values(filters)
    .filter(v => v !== '').length

  // Build human-readable labels for active filter badges
  const activeFilters = Object.entries(filters)
    .filter(([, v]) => v !== '')
    .map(([key, value]) => ({
      key,
      label: buildLabel(key, value)
    }))

  return { filters, setFilter, clearFilter, clearAll, activeCount, activeFilters }
}

function buildLabel(key, value) {
  switch (key) {
    case 'search':     return `Search: "${value}"`
    case 'type':       return value === 'income' ? 'Income only' : 'Expenses only'
    case 'category':   return `Category: ${value}`
    case 'account_id': return 'Account filtered'
    case 'dateFrom':   return `From: ${value}`
    case 'dateTo':     return `To: ${value}`
    default:           return value
  }
}