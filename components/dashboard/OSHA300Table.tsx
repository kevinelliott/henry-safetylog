'use client'

interface Incident {
  id: string
  incident_date: string
  type: string
  severity: string
  description: string
  reported_by_name: string | null
  location_on_site: string | null
  worksite: { name: string } | null
  investigation: {
    root_cause: string | null
    is_recordable: boolean | null
    recordability_reasoning: string | null
  } | null
}

interface OSHA300TableProps {
  incidents: Incident[]
  year: number
}

export function OSHA300Table({ incidents, year }: OSHA300TableProps) {
  // Map severity to OSHA injury type columns
  const getOSHAType = (incident: Incident) => {
    if (incident.severity === 'fatal') return 'Death'
    if (incident.type === 'injury') return 'Injury'
    return 'Illness'
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-slate-900 border border-slate-700 rounded-t-xl px-6 py-4">
        <div className="text-center">
          <div className="text-xs text-slate-400 uppercase tracking-widest mb-1">OSHA&apos;s Form 300</div>
          <h2 className="text-xl font-bold text-white">Log of Work-Related Injuries and Illnesses</h2>
          <p className="text-slate-400 text-sm mt-1">Year: {year}</p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-x border-b border-slate-700 rounded-b-xl">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-800/80 border-b border-slate-700">
              <th className="text-left px-3 py-3 text-slate-400 font-medium w-8">#</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Date</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Employee / Location</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Job Title</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Where Occurred</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Description</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Type</th>
              <th className="text-left px-3 py-3 text-slate-400 font-medium">Site</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {incidents.map((inc, idx) => (
              <tr key={inc.id} className={idx % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-900/10'}>
                <td className="px-3 py-3 text-slate-500">{idx + 1}</td>
                <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{inc.incident_date}</td>
                <td className="px-3 py-3 text-slate-300">{inc.reported_by_name || 'Unknown'}</td>
                <td className="px-3 py-3 text-slate-400">—</td>
                <td className="px-3 py-3 text-slate-300">{inc.location_on_site || 'General worksite'}</td>
                <td className="px-3 py-3 text-slate-300 max-w-xs">
                  <div className="truncate" title={inc.description}>{inc.description}</div>
                </td>
                <td className="px-3 py-3">
                  <span className={`px-2 py-0.5 rounded border text-xs ${
                    getOSHAType(inc) === 'Death' ? 'text-red-400 bg-red-900/20 border-red-800' :
                    getOSHAType(inc) === 'Injury' ? 'text-orange-400 bg-orange-900/20 border-orange-800' :
                    'text-blue-400 bg-blue-900/20 border-blue-800'
                  }`}>
                    {getOSHAType(inc)}
                  </span>
                </td>
                <td className="px-3 py-3 text-slate-400">
                  {(inc.worksite as { name: string } | null)?.name || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-4 grid grid-cols-4 gap-4">
        {[
          { label: 'Total Recordable Cases', value: incidents.length },
          { label: 'Cases with Days Away', value: incidents.filter((i) => i.severity === 'serious' || i.severity === 'fatal').length },
          { label: 'Cases with Restriction', value: incidents.filter((i) => i.severity === 'moderate').length },
          { label: 'Other Recordable Cases', value: incidents.filter((i) => i.severity === 'minor').length },
        ].map((stat) => (
          <div key={stat.label} className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
            <div className="text-2xl font-bold text-orange-400">{stat.value}</div>
            <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 text-xs text-slate-600 text-center">
        This log auto-populates from incidents marked as OSHA Recordable during investigation.
        All employers covered by Part 1904 must complete this form.
      </div>
    </div>
  )
}
