'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle, AlertTriangle, Loader2, ClipboardList } from 'lucide-react'
import type { RecordabilityAnswers } from '@/types'

interface RecordabilityQuestion {
  key: keyof RecordabilityAnswers
  label: string
  description: string
}

const RECORDABILITY_QUESTIONS: RecordabilityQuestion[] = [
  {
    key: 'resulted_in_death',
    label: 'Resulted in death?',
    description: 'Did the work-related injury or illness result in the death of the employee?',
  },
  {
    key: 'days_away_from_work',
    label: 'Days away from work?',
    description: 'Did the injury or illness result in one or more days away from work?',
  },
  {
    key: 'restricted_duty',
    label: 'Restricted duty or job transfer?',
    description: 'Did the injury or illness result in restricted work activity or job transfer?',
  },
  {
    key: 'medical_treatment_beyond_first_aid',
    label: 'Medical treatment beyond first aid?',
    description: 'Was the employee treated with prescription medications, stitches, splints, or other treatment beyond basic first aid?',
  },
  {
    key: 'loss_of_consciousness',
    label: 'Loss of consciousness?',
    description: 'Did the injured employee lose consciousness as a result of the incident?',
  },
  {
    key: 'significant_injury_diagnosed',
    label: 'Significant injury/illness diagnosed?',
    description: 'Did a physician or other licensed health care professional diagnose a significant injury or illness?',
  },
]

interface InvestigationWorkflowProps {
  incident: {
    id: string
    status: string
    type: string
    is_recordable: boolean | null
  }
  investigation: Record<string, unknown> | null
}

export function InvestigationWorkflow({ incident, investigation }: InvestigationWorkflowProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showRecordability, setShowRecordability] = useState(false)

  const [inv, setInv] = useState({
    root_cause: (investigation?.root_cause as string) || '',
    corrective_actions: (investigation?.corrective_actions as string) || '',
    notes: (investigation?.notes as string) || '',
  })

  const [recordabilityAnswers, setRecordabilityAnswers] = useState<RecordabilityAnswers>({
    resulted_in_death: null,
    days_away_from_work: null,
    restricted_duty: null,
    medical_treatment_beyond_first_aid: null,
    loss_of_consciousness: null,
    significant_injury_diagnosed: null,
  })

  const determineRecordability = (): { recordable: boolean; reasoning: string } => {
    const a = recordabilityAnswers
    if (a.resulted_in_death === true) {
      return { recordable: true, reasoning: 'The injury/illness resulted in the death of the employee.' }
    }
    if (a.days_away_from_work === true) {
      return { recordable: true, reasoning: 'The injury/illness resulted in days away from work.' }
    }
    if (a.restricted_duty === true) {
      return { recordable: true, reasoning: 'The injury/illness resulted in restricted work activity or job transfer.' }
    }
    if (a.medical_treatment_beyond_first_aid === true) {
      return { recordable: true, reasoning: 'The injury/illness required medical treatment beyond first aid.' }
    }
    if (a.loss_of_consciousness === true) {
      return { recordable: true, reasoning: 'The employee lost consciousness as a result of the incident.' }
    }
    if (a.significant_injury_diagnosed === true) {
      return { recordable: true, reasoning: 'A significant injury or illness was diagnosed by a licensed healthcare professional.' }
    }

    const allAnswered = Object.values(a).every((v) => v !== null)
    if (!allAnswered) {
      return { recordable: false, reasoning: 'Pending — answer all questions above.' }
    }

    return { recordable: false, reasoning: 'None of the OSHA recordability criteria are met. This incident is NOT recordable.' }
  }

  const handleSaveInvestigation = async () => {
    if (!inv.root_cause.trim() || !inv.corrective_actions.trim()) {
      setError('Root cause and corrective actions are required.')
      return
    }
    setLoading('save')
    setError(null)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (investigation?.id) {
        await supabase
          .from('investigations')
          .update({ ...inv, investigated_at: new Date().toISOString() })
          .eq('id', investigation.id as string)
      } else {
        await supabase
          .from('investigations')
          .insert({
            incident_id: incident.id,
            investigator_id: user?.id,
            ...inv,
          })
      }

      // Update incident status to investigating
      if (incident.status === 'reported') {
        await supabase
          .from('incidents')
          .update({ status: 'investigating' })
          .eq('id', incident.id)
      }

      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setLoading(null)
    }
  }

  const handleRecordabilityDetermination = async () => {
    const { recordable, reasoning } = determineRecordability()
    const allAnswered = Object.values(recordabilityAnswers).every((v) => v !== null)

    if (!allAnswered && !recordable) {
      setError('Please answer all recordability questions.')
      return
    }

    setLoading('recordability')
    setError(null)

    try {
      const supabase = createClient()

      const invId = investigation?.id as string
      if (!invId) {
        setError('Please save investigation notes first.')
        return
      }

      await supabase
        .from('investigations')
        .update({
          recordability_determination: recordabilityAnswers,
          is_recordable: recordable,
          recordability_reasoning: reasoning,
          investigated_at: new Date().toISOString(),
        })
        .eq('id', invId)

      await supabase
        .from('incidents')
        .update({
          is_recordable: recordable,
          status: 'investigated',
        })
        .eq('id', incident.id)

      setShowRecordability(false)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save recordability determination')
    } finally {
      setLoading(null)
    }
  }

  const handleClose = async () => {
    if (incident.status !== 'investigated') {
      setError('Incidents must be fully investigated before closing.')
      return
    }
    setLoading('close')
    setError(null)

    try {
      const supabase = createClient()
      await supabase
        .from('incidents')
        .update({ status: 'closed' })
        .eq('id', incident.id)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to close incident')
    } finally {
      setLoading(null)
    }
  }

  const { recordable, reasoning } = determineRecordability()
  const allAnswered = Object.values(recordabilityAnswers).every((v) => v !== null)

  return (
    <div className="space-y-4">
      {/* Status timeline */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
        <h2 className="text-lg font-semibold text-white mb-4">Investigation Workflow</h2>
        <div className="flex items-center gap-2">
          {['reported', 'investigating', 'investigated', 'closed'].map((s, i) => {
            const statuses = ['reported', 'investigating', 'investigated', 'closed']
            const currentIdx = statuses.indexOf(incident.status)
            const stepIdx = i
            const done = currentIdx > stepIdx
            const active = currentIdx === stepIdx

            return (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`flex flex-col items-center flex-1 ${i === 0 ? '' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    done ? 'bg-green-900/30 border-green-600 text-green-400' :
                    active ? 'bg-orange-900/30 border-orange-500 text-orange-400' :
                    'bg-slate-800 border-slate-700 text-slate-600'
                  }`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <div className={`text-xs mt-1 capitalize text-center ${active ? 'text-orange-400' : done ? 'text-green-400' : 'text-slate-600'}`}>
                    {s}
                  </div>
                </div>
                {i < 3 && (
                  <div className={`h-0.5 flex-1 mb-4 ${done ? 'bg-green-700' : 'bg-slate-700'}`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Investigation Notes */}
      {incident.status !== 'closed' && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-4 h-4 text-orange-400" />
            <h3 className="font-semibold text-white">Investigation Notes</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Root Cause *</label>
              <textarea
                value={inv.root_cause}
                onChange={(e) => setInv((p) => ({ ...p, root_cause: e.target.value }))}
                placeholder="What was the underlying cause of this incident?"
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Corrective Actions *</label>
              <textarea
                value={inv.corrective_actions}
                onChange={(e) => setInv((p) => ({ ...p, corrective_actions: e.target.value }))}
                placeholder="What steps will be taken to prevent recurrence?"
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wide">Additional Notes</label>
              <textarea
                value={inv.notes}
                onChange={(e) => setInv((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Witnesses, contributing factors, other context..."
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>
            <button
              onClick={handleSaveInvestigation}
              disabled={!!loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading === 'save' ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Investigation Notes'}
            </button>
          </div>
        </div>
      )}

      {/* Recordability Determination */}
      {(incident.status === 'investigating' || incident.status === 'investigated') && incident.type !== 'near-miss' && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">OSHA Recordability</h3>
            {incident.is_recordable !== null ? (
              <span className={`text-xs px-2 py-1 rounded border ${incident.is_recordable ? 'text-red-400 bg-red-900/20 border-red-800' : 'text-green-400 bg-green-900/20 border-green-800'}`}>
                {incident.is_recordable ? 'RECORDABLE' : 'NOT RECORDABLE'}
              </span>
            ) : (
              <button
                onClick={() => setShowRecordability(!showRecordability)}
                className="text-xs text-orange-400 hover:text-orange-300"
              >
                {showRecordability ? 'Hide' : 'Determine Recordability'}
              </button>
            )}
          </div>

          {incident.is_recordable !== null && !!investigation?.recordability_reasoning && (
            <p className="text-sm text-slate-400">{String(investigation.recordability_reasoning)}</p>
          )}

          {showRecordability && incident.is_recordable === null && (
            <div className="space-y-3">
              <p className="text-sm text-slate-400 mb-4">
                Answer each question to determine if this incident meets OSHA recordability criteria (29 CFR 1904).
              </p>
              {RECORDABILITY_QUESTIONS.map((q) => (
                <div key={q.key} className="border border-slate-700 rounded-xl p-4">
                  <div className="text-sm font-medium text-white mb-1">{q.label}</div>
                  <div className="text-xs text-slate-500 mb-3">{q.description}</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setRecordabilityAnswers((prev) => ({ ...prev, [q.key]: true }))}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                        recordabilityAnswers[q.key] === true
                          ? 'bg-red-900/30 border-red-700 text-red-400'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Yes
                    </button>
                    <button
                      onClick={() => setRecordabilityAnswers((prev) => ({ ...prev, [q.key]: false }))}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                        recordabilityAnswers[q.key] === false
                          ? 'bg-green-900/30 border-green-700 text-green-400'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      No
                    </button>
                  </div>
                </div>
              ))}

              {/* Live determination */}
              {allAnswered && (
                <div className={`border rounded-xl p-4 ${recordable ? 'border-red-700 bg-red-900/20' : 'border-green-700 bg-green-900/20'}`}>
                  <div className={`font-bold text-sm mb-1 ${recordable ? 'text-red-400' : 'text-green-400'}`}>
                    {recordable ? '⚠ RECORDABLE' : '✓ NOT RECORDABLE'}
                  </div>
                  <p className="text-xs text-slate-400">{reasoning}</p>
                </div>
              )}

              <button
                onClick={handleRecordabilityDetermination}
                disabled={!!loading || !allAnswered}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
              >
                {loading === 'recordability' ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Confirm Determination'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Close incident */}
      {incident.status === 'investigated' && (
        <button
          onClick={handleClose}
          disabled={!!loading}
          className="w-full border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white disabled:opacity-50 font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
        >
          {loading === 'close' ? <><Loader2 className="w-4 h-4 animate-spin" /> Closing...</> : 'Mark as Closed'}
        </button>
      )}

      {/* Closed state */}
      {incident.status === 'closed' && investigation && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="text-sm font-medium text-slate-300 uppercase tracking-wide">Investigation Summary</div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Root Cause</div>
            <p className="text-sm text-slate-300">{investigation.root_cause as string || '—'}</p>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Corrective Actions</div>
            <p className="text-sm text-slate-300">{investigation.corrective_actions as string || '—'}</p>
          </div>
        </div>
      )}
    </div>
  )
}
