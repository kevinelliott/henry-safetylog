import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export default async function IncidentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: worksites } = await supabase
    .from('worksites')
    .select('id')
    .eq('owner_id', user?.id)

  const worksiteIds = worksites?.map((w) => w.id) || []

  const { data: incidents } = worksiteIds.length > 0
    ? await supabase
        .from('incidents')
        .select('*, worksite:worksites(name, slug)')
        .in('worksite_id', worksiteIds)
        .order('incident_date', { ascending: false })
    : { data: [] }

  const allIncidents = incidents || []

  const statusColors: Record<string, string> = {
    reported: 'text-blue-400 bg-blue-900/20 border-blue-800',
    investigating: 'text-yellow-400 bg-yellow-900/20 border-yellow-800',
    investigated: 'text-purple-400 bg-purple-900/20 border-purple-800',
    closed: 'text-slate-500 bg-slate-800 border-slate-700',
  }

  const severityColors: Record<string, string> = {
    fatal: 'text-red-400 bg-red-900/20 border-red-800',
    serious: 'text-orange-400 bg-orange-900/20 border-orange-800',
    moderate: 'text-yellow-400 bg-yellow-900/20 border-yellow-800',
    minor: 'text-green-400 bg-green-900/20 border-green-800',
  }

  return (
    <div className="mt-12 md:mt-0">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Incidents</h1>
        <p className="text-slate-400 mt-1">All reported incidents across your worksites</p>
      </div>

      {/* Filter bar */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
        {['All', 'Reported', 'Investigating', 'Investigated', 'Closed'].map((filter) => (
          <button
            key={filter}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === 'All'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {allIncidents.length > 0 ? (
        <div className="space-y-2">
          {allIncidents.map((inc) => (
            <Link
              key={inc.id}
              href={`/dashboard/incidents/${inc.id}`}
              className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-colors"
            >
              <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
                inc.severity === 'fatal' ? 'text-red-400' :
                inc.severity === 'serious' ? 'text-orange-400' :
                inc.severity === 'moderate' ? 'text-yellow-400' : 'text-green-400'
              }`} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-white text-sm font-medium capitalize">{inc.type.replace('-', ' ')}</span>
                  <span className="text-slate-500 text-xs">·</span>
                  <span className="text-slate-400 text-xs">{inc.incident_date}</span>
                  {inc.location_on_site && (
                    <>
                      <span className="text-slate-500 text-xs">·</span>
                      <span className="text-slate-400 text-xs truncate">{inc.location_on_site}</span>
                    </>
                  )}
                </div>
                <p className="text-slate-500 text-sm truncate">{inc.description}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded border capitalize ${severityColors[inc.severity] || ''}`}>
                  {inc.severity}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded border capitalize ${statusColors[inc.status] || ''}`}>
                  {inc.status}
                </span>
                {inc.is_recordable === true && (
                  <span className="text-xs px-2 py-0.5 rounded border text-red-400 bg-red-900/20 border-red-800">
                    OSHA
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <AlertTriangle className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">No incidents yet</h2>
          <p className="text-slate-400">Incidents will appear here when workers submit reports via the public form.</p>
        </div>
      )}
    </div>
  )
}
