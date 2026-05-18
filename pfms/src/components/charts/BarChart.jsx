// src/components/charts/BarChart.jsx
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js'

// Register the parts of Chart.js we actually use (tree-shaking)
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

function BarChart({ trends = [] }) {
  const data = {
    labels: trends.map(t => t.label),
    datasets: [
      {
        label:           'Income',
        data:            trends.map(t => t.income),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',   // green
        borderColor:     'rgba(16, 185, 129, 1)',
        borderWidth:     0,
        borderRadius:    6,
        borderSkipped:   false
      },
      {
        label:           'Expense',
        data:            trends.map(t => t.expense),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',    // red
        borderColor:     'rgba(239, 68, 68, 1)',
        borderWidth:     0,
        borderRadius:    6,
        borderSkipped:   false
      }
    ]
  }

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { font: { size: 13 }, padding: 20, usePointStyle: true }
      },
      tooltip: {
        callbacks: {
          // Format tooltip values as Indian currency
          label: ctx => ` ₹${ctx.raw.toLocaleString('en-IN')}`
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 12 } } },
      y: {
        grid:  { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: { size: 11 },
          callback: val => `₹${(val / 1000).toFixed(0)}k`  // "₹50k"
        }
      }
    }
  }

  return (
    <div style={{ height: '280px', width: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  )
}

export default BarChart