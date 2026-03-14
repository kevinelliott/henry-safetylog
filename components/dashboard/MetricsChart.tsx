'use client'

import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface Incident {
  incident_date: string
  type: string
}

interface MetricsChartProps {
  incidents: Incident[]
}

export function MetricsChart({ incidents }: MetricsChartProps) {
  const data = useMemo(() => {
    const days: Record<string, { date: string; total: number; nearMiss: number }> = {}

    // Build last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      days[key] = { date: label, total: 0, nearMiss: 0 }
    }

    for (const inc of incidents) {
      const key = inc.incident_date
      if (days[key]) {
        days[key].total += 1
        if (inc.type === 'near-miss') days[key].nearMiss += 1
      }
    }

    return Object.values(days)
  }, [incidents])

  if (incidents.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-600">
        No incident data to display
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis
          dataKey="date"
          tick={{ fill: '#64748b', fontSize: 10 }}
          tickLine={false}
          interval={4}
        />
        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0' }}
          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
        />
        <Bar dataKey="total" name="Total" fill="#f97316" radius={[4, 4, 0, 0]} />
        <Bar dataKey="nearMiss" name="Near Miss" fill="#eab308" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
