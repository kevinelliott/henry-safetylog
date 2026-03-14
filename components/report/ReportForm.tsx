'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Camera, Upload, CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react'
import type { IncidentType, IncidentSeverity } from '@/types'

interface ReportFormProps {
  siteSlug: string
}

const incidentTypes: { value: IncidentType; label: string; emoji: string; desc: string }[] = [
  { value: 'injury', label: 'Injury', emoji: '🩹', desc: 'Someone was hurt' },
  { value: 'near-miss', label: 'Near Miss', emoji: '⚠️', desc: 'Almost happened — no injury' },
  { value: 'property-damage', label: 'Property Damage', emoji: '🔧', desc: 'Equipment or property damaged' },
  { value: 'environmental', label: 'Environmental', emoji: '🌿', desc: 'Spill, release, or environmental harm' },
]

const severityLevels: { value: IncidentSeverity; label: string; color: string; desc: string }[] = [
  { value: 'minor', label: 'Minor', color: 'border-green-600 bg-green-900/20 text-green-400', desc: 'First aid only, no lost time' },
  { value: 'moderate', label: 'Moderate', color: 'border-yellow-600 bg-yellow-900/20 text-yellow-400', desc: 'Medical attention required' },
  { value: 'serious', label: 'Serious', color: 'border-orange-600 bg-orange-900/20 text-orange-400', desc: 'Hospitalization or significant injury' },
  { value: 'fatal', label: 'Fatal', color: 'border-red-600 bg-red-900/20 text-red-400', desc: 'Death or life-threatening' },
]

type Step = 'type' | 'severity' | 'details' | 'photos' | 'submitted'

export function ReportForm({ siteSlug }: ReportFormProps) {
  const [step, setStep] = useState<Step>('type')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    type: '' as IncidentType | '',
    severity: '' as IncidentSeverity | '',
    incident_date: new Date().toISOString().split('T')[0],
    incident_time: new Date().toTimeString().slice(0, 5),
    location_on_site: '',
    description: '',
    reporter_name: '',
    photos: [] as File[],
  })

  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([])

  const handlePhotoAdd = (files: FileList | null) => {
    if (!files) return
    const newFiles = Array.from(files).slice(0, 5 - form.photos.length)
    const newPreviews = newFiles.map((f) => URL.createObjectURL(f))
    setForm((prev) => ({ ...prev, photos: [...prev.photos, ...newFiles] }))
    setPhotoPreviewUrls((prev) => [...prev, ...newPreviews])
  }

  const removePhoto = (idx: number) => {
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))
    setPhotoPreviewUrls((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Look up worksite by slug
      const { data: worksite, error: wsErr } = await supabase
        .from('worksites')
        .select('id')
        .eq('slug', siteSlug)
        .eq('is_active', true)
        .single()

      if (wsErr || !worksite) {
        // For demo mode (slug = 'demo'), still work
        if (siteSlug !== 'demo') {
          throw new Error('Worksite not found. Check the QR code URL.')
        }
      }

      const worksiteId = worksite?.id || '00000000-0000-0000-0000-000000000000'

      // Insert incident
      const { data: incident, error: incErr } = await supabase
        .from('incidents')
        .insert({
          worksite_id: worksiteId,
          reported_by_name: form.reporter_name || null,
          incident_date: form.incident_date,
          incident_time: form.incident_time || null,
          location_on_site: form.location_on_site || null,
          type: form.type,
          severity: form.severity,
          description: form.description,
          status: 'reported',
        })
        .select()
        .single()

      if (incErr) throw incErr

      // Upload photos if any
      if (incident && form.photos.length > 0) {
        for (const photo of form.photos) {
          const ext = photo.name.split('.').pop() || 'jpg'
          const path = `incidents/${incident.id}/${Date.now()}.${ext}`

          const { error: uploadErr } = await supabase.storage
            .from('incident-photos')
            .upload(path, photo, { contentType: photo.type })

          if (!uploadErr) {
            await supabase.from('incident_photos').insert({
              incident_id: incident.id,
              storage_path: path,
            })
          }
        }
      }

      setStep('submitted')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (step === 'submitted') {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-900/30 border border-green-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Report Submitted</h2>
        <p className="text-slate-400 mb-6">
          Your {form.type === 'near-miss' ? 'near-miss' : 'incident'} report has been received. The safety manager will be notified and will investigate promptly.
        </p>
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-left mb-6">
          <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">What happens next</div>
          <div className="space-y-2 text-sm text-slate-300">
            <div>1. Safety manager receives your report</div>
            <div>2. Investigation is opened and assigned</div>
            <div>3. Root cause and corrective actions documented</div>
            <div>4. OSHA recordability determined if applicable</div>
          </div>
        </div>
        <button
          onClick={() => {
            setStep('type')
            setForm({
              type: '',
              severity: '',
              incident_date: new Date().toISOString().split('T')[0],
              incident_time: new Date().toTimeString().slice(0, 5),
              location_on_site: '',
              description: '',
              reporter_name: '',
              photos: [],
            })
            setPhotoPreviewUrls([])
          }}
          className="text-sm text-slate-400 hover:text-white underline"
        >
          Submit another report
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        {(['type', 'severity', 'details', 'photos'] as Step[]).map((s, i) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full transition-colors ${
              step === s
                ? 'bg-orange-500'
                : ['type', 'severity', 'details', 'photos'].indexOf(step) > i
                ? 'bg-orange-700'
                : 'bg-slate-700'
            }`}
          />
        ))}
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-xl p-4 mb-4 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Step 1: Incident Type */}
      {step === 'type' && (
        <div>
          <h2 className="text-xl font-bold text-white mb-1">What happened?</h2>
          <p className="text-slate-400 text-sm mb-5">Select the type of incident</p>
          <div className="space-y-3">
            {incidentTypes.map((t) => (
              <button
                key={t.value}
                onClick={() => {
                  setForm((prev) => ({ ...prev, type: t.value }))
                  setStep('severity')
                }}
                className="w-full flex items-center gap-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 rounded-xl p-4 text-left transition-colors"
              >
                <span className="text-3xl">{t.emoji}</span>
                <div>
                  <div className="text-white font-semibold">{t.label}</div>
                  <div className="text-slate-400 text-sm">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Severity */}
      {step === 'severity' && (
        <div>
          <button onClick={() => setStep('type')} className="text-xs text-slate-500 hover:text-slate-300 mb-4">← Back</button>
          <h2 className="text-xl font-bold text-white mb-1">How serious?</h2>
          <p className="text-slate-400 text-sm mb-5">Select the severity level</p>
          <div className="space-y-3">
            {severityLevels.map((s) => (
              <button
                key={s.value}
                onClick={() => {
                  setForm((prev) => ({ ...prev, severity: s.value }))
                  setStep('details')
                }}
                className={`w-full flex items-center justify-between border rounded-xl p-4 text-left transition-colors hover:opacity-80 ${s.color}`}
              >
                <div>
                  <div className="font-semibold">{s.label}</div>
                  <div className="text-sm opacity-80">{s.desc}</div>
                </div>
                <div className="text-2xl">
                  {s.value === 'minor' ? '🟢' : s.value === 'moderate' ? '🟡' : s.value === 'serious' ? '🟠' : '🔴'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Details */}
      {step === 'details' && (
        <div>
          <button onClick={() => setStep('severity')} className="text-xs text-slate-500 hover:text-slate-300 mb-4">← Back</button>
          <h2 className="text-xl font-bold text-white mb-1">Incident Details</h2>
          <p className="text-slate-400 text-sm mb-5">Tell us what happened</p>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Date *</label>
                <input
                  type="date"
                  value={form.incident_date}
                  onChange={(e) => setForm((prev) => ({ ...prev, incident_date: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Time</label>
                <input
                  type="time"
                  value={form.incident_time}
                  onChange={(e) => setForm((prev) => ({ ...prev, incident_time: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Location on Site</label>
              <input
                type="text"
                value={form.location_on_site}
                onChange={(e) => setForm((prev) => ({ ...prev, location_on_site: e.target.value }))}
                placeholder="e.g. North scaffold, Loading dock, 3rd floor east wing"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">What happened? *</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what happened in as much detail as possible. What were you doing? What went wrong? Were others involved?"
                rows={5}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">
                Your Name
                {form.type === 'near-miss' && <span className="ml-1 text-green-500">(optional for near-misses)</span>}
              </label>
              <input
                type="text"
                value={form.reporter_name}
                onChange={(e) => setForm((prev) => ({ ...prev, reporter_name: e.target.value }))}
                placeholder={form.type === 'near-miss' ? 'Optional — near-miss reports can be anonymous' : 'Your full name'}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              onClick={() => {
                if (!form.description.trim()) {
                  setError('Please describe what happened.')
                  return
                }
                setError(null)
                setStep('photos')
              }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Photos */}
      {step === 'photos' && (
        <div>
          <button onClick={() => setStep('details')} className="text-xs text-slate-500 hover:text-slate-300 mb-4">← Back</button>
          <h2 className="text-xl font-bold text-white mb-1">Add Photos</h2>
          <p className="text-slate-400 text-sm mb-5">Photos help with the investigation (optional, up to 5)</p>

          {/* Photo grid */}
          {photoPreviewUrls.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mb-4">
              {photoPreviewUrls.map((url, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {form.photos.length < 5 && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                capture="environment"
                className="hidden"
                onChange={(e) => handlePhotoAdd(e.target.files)}
              />
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.setAttribute('capture', 'environment')
                      fileInputRef.current.click()
                    }
                  }}
                  className="flex flex-col items-center gap-2 bg-slate-800/50 border border-slate-700 border-dashed rounded-xl py-6 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
                >
                  <Camera className="w-6 h-6" />
                  <span className="text-sm">Take Photo</span>
                </button>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.removeAttribute('capture')
                      fileInputRef.current.click()
                    }
                  }}
                  className="flex flex-col items-center gap-2 bg-slate-800/50 border border-slate-700 border-dashed rounded-xl py-6 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm">Choose Photo</span>
                </button>
              </div>
            </div>
          )}

          {/* Summary before submit */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-4">
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Report Summary</div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Type</span>
                <span className="text-white capitalize">{form.type.replace('-', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Severity</span>
                <span className="text-white capitalize">{form.severity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date</span>
                <span className="text-white">{form.incident_date}</span>
              </div>
              {form.location_on_site && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Location</span>
                  <span className="text-white">{form.location_on_site}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Photos</span>
                <span className="text-white">{form.photos.length}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Report'
            )}
          </button>
        </div>
      )}
    </div>
  )
}
