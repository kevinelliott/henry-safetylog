import { createClient } from '@/lib/supabase-server'
import { FileText, Download, AlertCircle } from 'lucide-react'
import { OSHA300Table } from '@/components/dashboard/OSHA300Table'

export default async function OSHA300Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: worksites } = await supabase
    .from('worksites')
    .select('*')
    .eq('owner_id', user?.id)

  const worksiteIds = worksites?.map((w) => w.id) || []

  const year = new Date().getFullYear()

  const { data: recordableIncidents } = worksiteIds.length > 0
    ? await supabase
        .from('incidents')
        .select(`
          *,
          worksite:worksites(name),
          investigation:investigations(
            root_cause,
            corrective_actions,
            is_recordable,
            recordability_reasoning,
            investigated_at
          )
        `)
        .in('worksite_id', worksiteIds)
        .eq('is_recordable', true)
        .gte('incident_date', `${year}-01-01`)
        .lte('incident_date', `${year}-12-31`)
        .order('incident_date', { ascending: true })
    : { data: [] }

  return (
    <div className="mt-12 md:mt-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">OSHA 300 Log</h1>
          <p className="text-slate-400 mt-1">Log of Work-Related Injuries and Illnesses — {year}</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 border border-slate-700 hover:border-slate-600 text-slate-300 px-4 py-2.5 rounded-xl text-sm transition-colors">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-blue-900/20 border border-blue-800 rounded-xl p-4 mb-6 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-300">
          <strong>OSHA Form 300</strong> — This log auto-populates with all incidents marked as OSHA Recordable during the investigation workflow.
          Employers with 10 or more employees must maintain this log. Post your OSHA 300A Summary from February 1 – April 30 each year.
        </div>
      </div>

      {recordableIncidents && recordableIncidents.length > 0 ? (
        <OSHA300Table incidents={recordableIncidents} year={year} />
      ) : (
        <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl">
          <FileText className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">No Recordable Incidents</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Incidents marked as OSHA Recordable during the investigation process will automatically appear here.
          </p>
        </div>
      )}
    </div>
  )
}
