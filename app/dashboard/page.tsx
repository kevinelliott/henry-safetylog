import { createClient } from '@/lib/supabase-server'
import { calculateTRIR } from '@/lib/utils'
import { AlertTriangle, TrendingUp, Building2, CheckCircle2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { MetricsChart } from '@/components/dashboard/MetricsChart'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch worksites
  const { data: worksites } = await supabase
    .from('worksites')
    .select('*')
    .eq('owner_id', user?.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  // Fetch recent incidents across all worksites
  const worksiteIds = worksites?.map((w) => w.id) || []
  const { data: incidents } = worksiteIds.length > 0
    ? await supabase
        .from('incidents')
        .select('*, worksite:worksites(name, slug)')
        .in('worksite_id', worksiteIds)
        .order('created_at', { ascending: false })
        .limit(50)
    : { data: [] }

  const allIncidents = incidents || []
  const openIncidents = allIncidents.filter((i) => i.status !== 'closed')
  const nearMisses = allIncidents.filter((i) => i.type === 'near-miss')
  const recordable = allIncidents.filter((i) => i.is_recordable === true)

  // TRIR calculation across all sites
  const totalHours = worksites?.reduce((sum, w) => sum + (w.annual_hours_worked || 0), 0) || 0
  const trir = calculateTRIR(recordable.length, totalHours)

  const metrics = [
    {
      label: 'Total Incidents',
      value: allIncidents.length,
      icon: AlertTriangle,
      color: 'text-orange-400',
      bg: 'bg-orange-900/20 border-orange-800',
    },
    {
      label: 'Open Incidents',
      value: openIncidents.length,
      icon: AlertCircle,
      color: 'text-red-400',
      bg: 'bg-red-900/20 border-red-800',
    },
    {
      label: 'Near Misses',
      value: nearMisses.length,
      icon: TrendingUp,
      color: 'text-yellow-400',
      bg: 'bg-yellow-900/20 border-yellow-800',
    },
    {
      label: 'TRIR',
      value: trir.toFixed(2),
      icon: CheckCircle2,
      color: 'text-blue-400',
      bg: 'bg-blue-900/20 border-blue-800',
      tooltip: 'Total Recordable Incident Rate = (Recordable Incidents × 200,000) / Hours Worked',
    },
  ]

  return (
    <div className="mt-12 md:mt-0">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Safety Dashboard</h1>
        <p className="text-slate-400 mt-1">Overview of all worksites and incidents</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {metrics.map((m) => (
          <div key={m.label} className={`border rounded-xl p-4 ${m.bg}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-400 uppercase tracking-wide">{m.label}</span>
              <m.icon className={`w-4 h-4 ${m.color}`} />
            </div>
            <div className={`text-3xl font-bold ${m.color}`}>{m.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Incident Trend (Last 30 Days)</h2>
          <MetricsChart incidents={allIncidents} />
        </div>

        {/* Worksites */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Worksites</h2>
            <Link href="/dashboard/worksites" className="text-xs text-orange-400 hover:text-orange-300">View all</Link>
          </div>
          {worksites && worksites.length > 0 ? (
            <div className="space-y-3">
              {worksites.slice(0, 5).map((site) => {
                const siteIncidents = allIncidents.filter((i) => i.worksite_id === site.id)
                const openCount = siteIncidents.filter((i) => i.status !== 'closed').length
                return (
                  <Link
                    key={site.id}
                    href={`/dashboard/worksites/${site.id}`}
                    className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="text-sm text-white truncate">{site.name}</span>
                    </div>
                    {openCount > 0 && (
                      <span className="text-xs bg-red-900/40 text-red-400 border border-red-800 px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                        {openCount} open
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No worksites yet</p>
              <Link href="/dashboard/worksites" className="text-orange-400 text-sm hover:text-orange-300 mt-2 inline-block">
                Add your first worksite →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="mt-6 bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Incidents</h2>
          <Link href="/dashboard/incidents" className="text-xs text-orange-400 hover:text-orange-300">View all</Link>
        </div>
        {allIncidents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-800">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Severity</th>
                  <th className="pb-3 font-medium">Site</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {allIncidents.slice(0, 8).map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-800/30">
                    <td className="py-3 text-slate-300">{inc.incident_date}</td>
                    <td className="py-3 text-slate-300 capitalize">{inc.type.replace('-', ' ')}</td>
                    <td className="py-3">
                      <span className={`capitalize text-xs px-2 py-0.5 rounded border ${
                        inc.severity === 'fatal' ? 'text-red-400 bg-red-900/30 border-red-800' :
                        inc.severity === 'serious' ? 'text-orange-400 bg-orange-900/30 border-orange-800' :
                        inc.severity === 'moderate' ? 'text-yellow-400 bg-yellow-900/30 border-yellow-800' :
                        'text-green-400 bg-green-900/30 border-green-800'
                      }`}>
                        {inc.severity}
                      </span>
                    </td>
                    <td className="py-3 text-slate-400">{(inc.worksite as { name: string } | null)?.name || '—'}</td>
                    <td className="py-3">
                      <Link
                        href={`/dashboard/incidents/${inc.id}`}
                        className="capitalize text-xs px-2 py-0.5 rounded border text-blue-400 bg-blue-900/20 border-blue-800 hover:bg-blue-900/40 transition-colors"
                      >
                        {inc.status}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">
            No incidents reported yet
          </div>
        )}
      </div>
    </div>
  )
}
