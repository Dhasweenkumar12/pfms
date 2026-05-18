// src/utils/formatters.js
import { format } from 'date-fns'

// Format number as Indian Rupees: 12500 → "₹12,500.00"
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount)
}

// Format a date string nicely: "2024-01-15" → "Jan 15, 2024"
export const formatDate = (dateString) => {
  return format(new Date(dateString), 'MMM dd, yyyy')
}

// Get current month (1-12) and year
export const getCurrentMonth = () => new Date().getMonth() + 1
export const getCurrentYear  = () => new Date().getFullYear()