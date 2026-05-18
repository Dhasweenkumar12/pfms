// src/components/charts/PieChart.jsx
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { CATEGORY_COLORS } from '../../utils/constants'

ChartJS.register(ArcElement, Tooltip, Legend)

function PieChart({ categoryBreakdown = {} }) {
  const labels  = Object.keys(categoryBreakdown)
  const values  = Object.values(categoryBreakdown)
  const colors  = labels.map(l => CATEGORY_COLORS[l] || '#C9CBCF')

  // Show a placeholder if no expense data exists yet
  if (labels.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={{ color: '#9CA3AF', fontSize: '14px' }}>
          No expense data this month
        </p>
      </div>
    )
  }

  const data = {
    labels,
    datasets: [{
      data:            values,
      backgroundColor: colors.map(c => c + 'CC'),   // add slight transparency
      borderColor:     colors,
      borderWidth:     2,
      hoverOffset:     8
    }]
  }

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    cutout:              '65%',                   // makes it a donut not a pie
    plugins: {
      legend: {
        position: 'right',
        labels: {
          font:          { size: 12 },
          padding:       12,
          usePointStyle: true,
          boxWidth:      10
        }
      },
      tooltip: {
        callbacks: {
          label: ctx => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0)
            const pct   = ((ctx.raw / total) * 100).toFixed(1)
            return ` ₹${ctx.raw.toLocaleString('en-IN')} (${pct}%)`
          }
        }
      }
    }
  }

  return (
    <div style={{ height: '280px', width: '100%' }}>
      <Doughnut data={data} options={options} />
    </div>
  )
}

const styles = {
  empty: {
    height: '280px', display: 'flex',
    alignItems: 'center', justifyContent: 'center'
  }
}

export default PieChart