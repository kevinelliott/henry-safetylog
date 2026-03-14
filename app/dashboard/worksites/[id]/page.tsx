import { createClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, AlertTriangle } from 'lucide-react'
import { WorksiteQRCode } from '@/components/dashboard/WorksiteQRCode'
import { headers } from 'next/headers'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function WorksitePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: worksite } = await supabase
    .from('worksites')
    .select('*')
    .eq('id', id)
    .eq('owner_id', user?.id)
    .single()

  if (!worksite) notFound()

  const { data: incidents } = await supabase
    .from('incidents')
    .select('*')
    .eq('worksite_id', id)
    .order('created_at', { ascending: false })

  const allHeaders = await headers()
  const host = allHeaders.get('host') || 'localhost:3000'
  const protocol = host.includes('localhost') ? 'http' : 'https'
  const reportUrl = `${protocol}://${host}/report/${worksite.slug}`

  const openIncidents = (incidents || []).filter((i) => i.status !== 'closed')

  return (
    <div className="mt-12 md:mt-0">
      <div className="mb-6">
        <Link href="/dashboard/worksites" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Worksites
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{worksite.name}</h1>
            <p className="text-slate-400 mt-1">
              {worksite.city}{worksite.state ? `, ${worksite.state}` : ''} · {worksite.industry || 'General industry'}
            </p>
          </div>
          <Link
            href={`/report/${worksite.slug}`}
            target="_blank"
            className="flex items-center gap-2 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white px-4 py-2 rounded-xl text-sm transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Open Report Form
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* QR Code */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">QR Code</h2>
          <WorksiteQRCode url={reportUrl} siteName={worksite.name} />
          <div className="mt-4 bg-slate-800/50 rounded-lg p-3">
            <div className="text-xs text-slate-500 mb-1">Report URL</div>
            <div className="text-sm text-orange-400 break-all font-mono">{reportUrl}</div>
          </div>
        </div>

        {/* Stats */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 mb-1">Total Incidents</div>
              <div className="text-3xl font-bold text-orange-400">{incidents?.length || 0}</div>
            </div>
            <div className="bg-slate-900/50 border border-red-900/30 rounded-xl p-4">
              <div className="text-xs text-slate-500 mb-1">Open</div>
              <div className="text-3xl font-bold text-red-400">{openIncidents.length}</div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-500 mb-1">Annual Hours</div>
              <div className="text-2xl font-bold text-blue-400">{worksite.annual_hours_worked?.toLocaleString()}</div>
            </div>
          </div>

          {/* Recent incidents for this site */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">Recent Incidents</h3>
              <Link href={`/dashboard/incidents?site=${id}`} className="text-xs text-orange-400 hover:text-orange-300">
                View all
              </Link>
            </div>
            {incidents && incidents.length > 0 ? (
              <div className="space-y-3">
                {incidents.slice(0, 6).map((inc) => (
                  <Link
                    key={inc.id}
                    href={`/dashboard/incidents/${inc.id}`}
                    className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${
                      inc.severity === 'fatal' ? 'text-red-400' :
                      inc.severity === 'serious' ? 'text-orange-400' :
                      inc.severity === 'moderate' ? 'text-yellow-400' : 'text-green-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white capitalize">{inc.type.replace('-', ' ')} · {inc.incident_date}</div>
                      <div className="text-xs text-slate-500 truncate">{inc.description}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border capitalize flex-shrink-0 ${
                      inc.status === 'reported' ? 'text-blue-400 bg-blue-900/20 border-blue-800' :
                      inc.status === 'investigating' ? 'text-yellow-400 bg-yellow-900/20 border-yellow-800' :
                      inc.status === 'investigated' ? 'text-purple-400 bg-purple-900/20 border-purple-800' :
                      'text-slate-500 bg-slate-800 border-slate-700'
                    }`}>
                      {inc.status}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-500 text-sm">
                No incidents reported yet for this site
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
