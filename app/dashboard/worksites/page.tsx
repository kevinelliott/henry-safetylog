import { createClient } from '@/lib/supabase-server'
import Link from 'next/link'
import { Building2, Plus, QrCode, ExternalLink } from 'lucide-react'
import { NewWorksiteDialog } from '@/components/dashboard/NewWorksiteDialog'

export default async function WorksitesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: worksites } = await supabase
    .from('worksites')
    .select('*')
    .eq('owner_id', user?.id)
    .order('created_at', { ascending: false })

  return (
    <div className="mt-12 md:mt-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Worksites</h1>
          <p className="text-slate-400 mt-1">Manage your job sites and incident reporting URLs</p>
        </div>
        <NewWorksiteDialog />
      </div>

      {worksites && worksites.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {worksites.map((site) => (
            <div key={site.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Building2 className="w-5 h-5 text-orange-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-white font-semibold truncate">{site.name}</h3>
                    {site.city && (
                      <p className="text-slate-500 text-xs">{site.city}{site.state ? `, ${site.state}` : ''}</p>
                    )}
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border ml-2 flex-shrink-0 ${site.is_active ? 'text-green-400 bg-green-900/20 border-green-800' : 'text-slate-500 bg-slate-800 border-slate-700'}`}>
                  {site.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-3 mb-4">
                <div className="text-xs text-slate-500 mb-1">Public Report URL</div>
                <div className="text-sm text-orange-400 truncate font-mono">
                  /report/{site.slug}
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href={`/dashboard/worksites/${site.id}`}
                  className="flex-1 text-center text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg transition-colors"
                >
                  Manage
                </Link>
                <Link
                  href={`/report/${site.slug}`}
                  target="_blank"
                  className="flex items-center gap-1 text-sm border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white px-3 py-2 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Form
                </Link>
                <Link
                  href={`/dashboard/worksites/${site.id}?tab=qr`}
                  className="flex items-center gap-1 text-sm border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white px-3 py-2 rounded-lg transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  QR
                </Link>
              </div>
            </div>
          ))}

          {/* Add new tile */}
          <NewWorksiteDialog asCard />
        </div>
      ) : (
        <div className="text-center py-20">
          <Building2 className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">No worksites yet</h2>
          <p className="text-slate-400 mb-6">Create your first worksite to start collecting incident reports.</p>
          <NewWorksiteDialog />
        </div>
      )}
    </div>
  )
}
