'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Plus, X, Loader2, Building2 } from 'lucide-react'
import { slugify } from '@/lib/utils'

export function NewWorksiteDialog({ asCard = false }: { asCard?: boolean }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    industry: '',
    annual_hours_worked: '200000',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const slug = slugify(form.name)

      const { error: err } = await supabase.from('worksites').insert({
        owner_id: user.id,
        name: form.name.trim(),
        slug,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        industry: form.industry || null,
        annual_hours_worked: parseInt(form.annual_hours_worked) || 200000,
        is_active: true,
      })

      if (err) throw err

      setOpen(false)
      setForm({ name: '', address: '', city: '', state: '', industry: '', annual_hours_worked: '200000' })
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create worksite')
    } finally {
      setLoading(false)
    }
  }

  if (asCard) {
    return (
      <>
        <button
          onClick={() => setOpen(true)}
          className="border-2 border-dashed border-slate-700 hover:border-orange-500/50 rounded-xl p-5 flex flex-col items-center justify-center gap-3 text-slate-500 hover:text-orange-400 transition-colors min-h-[180px]"
        >
          <Plus className="w-8 h-8" />
          <span className="text-sm font-medium">Add Worksite</span>
        </button>
        {open && <WorksiteModal form={form} setForm={setForm} loading={loading} error={error} onSubmit={handleSubmit} onClose={() => setOpen(false)} />}
      </>
    )
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors"
      >
        <Plus className="w-4 h-4" />
        New Worksite
      </button>
      {open && <WorksiteModal form={form} setForm={setForm} loading={loading} error={error} onSubmit={handleSubmit} onClose={() => setOpen(false)} />}
    </>
  )
}

function WorksiteModal({
  form, setForm, loading, error, onSubmit, onClose
}: {
  form: { name: string; address: string; city: string; state: string; industry: string; annual_hours_worked: string }
  setForm: (f: typeof form) => void
  loading: boolean
  error: string | null
  onSubmit: (e: React.FormEvent) => void
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-bold text-white">New Worksite</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-lg p-3 mb-4">{error}</div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Site Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Downtown Tower Project"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500"
            />
            {form.name && (
              <p className="text-xs text-slate-500 mt-1">URL: /report/{slugify(form.name)}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Chicago"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="IL"
                maxLength={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Industry</label>
            <select
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500"
            >
              <option value="">Select industry...</option>
              <option value="construction">Construction</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="warehousing">Warehousing / Distribution</option>
              <option value="utilities">Utilities</option>
              <option value="mining">Mining / Extraction</option>
              <option value="transportation">Transportation</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">
              Annual Hours Worked
              <span className="ml-1 text-slate-600 normal-case">(for TRIR calculation)</span>
            </label>
            <input
              type="number"
              value={form.annual_hours_worked}
              onChange={(e) => setForm({ ...form, annual_hours_worked: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-700 text-slate-400 hover:text-white py-2.5 rounded-xl text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : 'Create Worksite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
