import { ReportForm } from '@/components/report/ReportForm'
import { HardHat, ShieldCheck } from 'lucide-react'

interface PageProps {
  params: Promise<{ siteSlug: string }>
}

export default async function ReportPage({ params }: PageProps) {
  const { siteSlug } = await params

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {/* Header */}
      <div className="bg-orange-500 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <HardHat className="w-6 h-6 text-white flex-shrink-0" />
          <div>
            <div className="text-white font-bold text-sm uppercase tracking-wide">SafetyLog</div>
            <div className="text-orange-100 text-xs">Incident / Near-Miss Report</div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Intro */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-6 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-orange-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-slate-200 font-medium mb-1">Report any incident or near-miss</p>
            <p className="text-xs text-slate-400">
              Your report helps keep everyone safe. Near-miss reports can be anonymous.
              This form takes about 2 minutes to complete.
            </p>
          </div>
        </div>

        <ReportForm siteSlug={siteSlug} />

        <div className="mt-8 text-center text-xs text-slate-600">
          Powered by <span className="text-slate-500">SafetyLog</span> · Site: {siteSlug}
        </div>
      </div>
    </div>
  )
}
