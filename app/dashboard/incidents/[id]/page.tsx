import { createClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { InvestigationWorkflow } from '@/components/dashboard/InvestigationWorkflow'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function IncidentDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get incident
  const { data: incident } = await supabase
    .from('incidents')
    .select(`
      *,
      worksite:worksites(id, name, slug, owner_id),
      investigation:investigations(*),
      photos:incident_photos(*)
    `)
    .eq('id', id)
    .single()

  if (!incident) notFound()

  // Verify ownership via worksite
  const worksite = incident.worksite as { owner_id: string; name: string; slug: string } | null
  if (!worksite || worksite.owner_id !== user?.id) notFound()

  // Get photo URLs
  const photos = (incident.photos as Array<{ storage_path: string }> | null) || []
  const photoUrls = photos.map((p) => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
    return `${supabaseUrl}/storage/v1/object/public/incident-photos/${p.storage_path}`
  })

  const severityColors: Record<string, string> = {
    fatal: 'text-red-400 bg-red-900/20 border-red-800',
    serious: 'text-orange-400 bg-orange-900/20 border-orange-800',
    moderate: 'text-yellow-400 bg-yellow-900/20 border-yellow-800',
    minor: 'text-green-400 bg-green-900/20 border-green-800',
  }

  return (
    <div className="mt-12 md:mt-0">
      <div className="mb-6">
        <Link href="/dashboard/incidents" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Incidents
        </Link>

        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white capitalize">{incident.type.replace('-', ' ')} Report</h1>
            <p className="text-slate-400 mt-1">{worksite.name} · {incident.incident_date}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-sm px-3 py-1 rounded-lg border capitalize ${severityColors[incident.severity] || ''}`}>
              {incident.severity}
            </span>
            <span className={`text-sm px-3 py-1 rounded-lg border capitalize ${
              incident.status === 'reported' ? 'text-blue-400 bg-blue-900/20 border-blue-800' :
              incident.status === 'investigating' ? 'text-yellow-400 bg-yellow-900/20 border-yellow-800' :
              incident.status === 'investigated' ? 'text-purple-400 bg-purple-900/20 border-purple-800' :
              'text-slate-500 bg-slate-800 border-slate-700'
            }`}>
              {incident.status}
            </span>
            {incident.is_recordable === true && (
              <span className="text-sm px-3 py-1 rounded-lg border text-red-400 bg-red-900/20 border-red-800">
                OSHA Recordable
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Incident Details */}
        <div className="space-y-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold text-white mb-4">Incident Details</h2>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-slate-400 text-sm">Date</dt>
                <dd className="text-white text-sm">{incident.incident_date}</dd>
              </div>
              {incident.incident_time && (
                <div className="flex justify-between">
                  <dt className="text-slate-400 text-sm">Time</dt>
                  <dd className="text-white text-sm">{incident.incident_time}</dd>
                </div>
              )}
              {incident.location_on_site && (
                <div className="flex justify-between">
                  <dt className="text-slate-400 text-sm">Location</dt>
                  <dd className="text-white text-sm text-right max-w-xs">{incident.location_on_site}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate-400 text-sm">Type</dt>
                <dd className="text-white text-sm capitalize">{incident.type.replace('-', ' ')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400 text-sm">Severity</dt>
                <dd className="text-white text-sm capitalize">{incident.severity}</dd>
              </div>
              {incident.reported_by_name && (
                <div className="flex justify-between">
                  <dt className="text-slate-400 text-sm">Reporter</dt>
                  <dd className="text-white text-sm">{incident.reported_by_name}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Description</h3>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{incident.description}</p>
          </div>

          {/* Photos */}
          {photoUrls.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Photos ({photoUrls.length})</h3>
              <div className="grid grid-cols-3 gap-2">
                {photoUrls.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Photo ${i + 1}`}
                      className="rounded-lg aspect-square object-cover w-full hover:opacity-80 transition-opacity"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Investigation Workflow */}
        <div>
          <InvestigationWorkflow
            incident={incident}
            investigation={incident.investigation as Record<string, unknown> | null}
          />
        </div>
      </div>
    </div>
  )
}
