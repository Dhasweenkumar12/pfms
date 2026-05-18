// src/utils/exportCSV.js
import Papa from 'papaparse'
import { format } from 'date-fns'

/**
 * Converts an array of transaction objects into a downloadable CSV file.
 * Called from the Reports page.
 */
export function exportTransactionsToCSV(transactions, filename = 'transactions.csv') {
  if (transactions.length === 0) {
    alert('No transactions to export.')
    return
  }

  // Shape each row for the CSV — only include fields users care about
  const rows = transactions.map(tx => ({
    Date:        tx.date,
    Type:        tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
    Category:    tx.category,
    Description: tx.description || '',
    Amount:      tx.amount,
    Account:     tx.accounts?.name || 'N/A',
    'Account Type': tx.accounts?.type || 'N/A'
  }))

  // Use PapaParse to convert array of objects → CSV string
  const csv = Papa.unparse(rows, {
    header: true,        // include column headers
    quotes: true         // wrap fields in quotes (handles commas in descriptions)
  })

  // Create an invisible anchor element and programmatically click it to trigger download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href     = url
  link.download = filename
  link.click()

  // Clean up the object URL from memory
  URL.revokeObjectURL(url)
}

/**
 * Generates a clean filename like "PFMS_Report_June_2024.csv"
 */
export function buildReportFilename(month, year) {
  const monthName = new Date(year, month - 1, 1)
    .toLocaleString('default', { month: 'long' })
  return `PFMS_Report_${monthName}_${year}.csv`
}