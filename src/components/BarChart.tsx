import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { useMounted } from '../lib/session'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

/** Single-series bar chart in the label's sky blue; the highlighted bar is brighter. */
export function BarChart({
  labels,
  values,
  label,
  highlight,
  format,
  onSelect,
}: {
  labels: string[]
  values: number[]
  label: string
  highlight?: number
  format: (n: number) => string
  onSelect?: (index: number) => void
}) {
  const mounted = useMounted()
  if (!mounted) return <div className="h-full w-full rounded-xl bg-ink-3/50 animate-pulse" />
  return (
    <Bar
      role="img"
      aria-label={`${label} by month. Values are listed in the table below.`}
      data={{
        labels,
        datasets: [
          {
            label,
            data: values,
            backgroundColor: values.map((_, i) =>
              i === highlight ? '#8cc8ec' : 'rgba(61, 143, 209, 0.55)',
            ),
            hoverBackgroundColor: '#bfe2f6',
            borderRadius: { topLeft: 4, topRight: 4 },
            borderSkipped: 'bottom',
            maxBarThickness: 34,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 500 },
        onClick: (_e, els) => {
          if (els[0] && onSelect) onSelect(els[0].index)
        },
        onHover: (e, els) => {
          const t = e.native?.target as HTMLElement | undefined
          if (t) t.style.cursor = els.length && onSelect ? 'pointer' : 'default'
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#122843',
            borderColor: 'rgba(140,200,236,0.25)',
            borderWidth: 1,
            titleColor: '#e9f4fb',
            bodyColor: '#e9f4fb',
            padding: 10,
            displayColors: false,
            callbacks: { label: (ctx) => `${label}: ${format(ctx.parsed.y ?? 0)}` },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: 'rgba(140,200,236,0.18)' },
            ticks: { color: '#8ea7c3', font: { size: 11 }, callback: (_v, i) => labels[i]?.split(' ')[0] },
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: 'rgba(140,200,236,0.08)' },
            ticks: { color: '#5d7896', font: { size: 11 }, callback: (v) => format(Number(v)), maxTicksLimit: 5 },
          },
        },
      }}
    />
  )
}
