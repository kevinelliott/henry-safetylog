"use client"

import React, { useEffect, useState } from "react"
import { Shield, CheckCircle2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase"

interface Company {
  id: string
  name: string
  slug: string
}

export default function WorkerReportPage({
  params,
}: {
  params: Promise<{ "company-slug": string }>
}) {
  const resolvedParams = React.use(params)
  const slug = resolvedParams["company-slug"]
  const [company, setCompany] = useState<Company | null>(null)
  const [loadingCompany, setLoadingCompany] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [referenceNumber, setReferenceNumber] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    description: "",
    when: "",
    location: "",
    severity: "Minor",
    anonymous: false,
    reporter_name: "",
    reporter_contact: "",
  })

  useEffect(() => {
    const fetchCompany = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("companies")
        .select("id, name, slug")
        .eq("slug", slug)
        .single()
      setCompany(data as Company | null)
      setLoadingCompany(false)
    }
    fetchCompany()
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const supabase = createClient()
    const refNum = `INC-${Date.now().toString(36).toUpperCase()}`

    const { error: insertError } = await supabase.from("incidents").insert({
      company_id: company?.id,
      description: form.description,
      incident_date: form.when ? form.when.split("T")[0] : new Date().toISOString().split("T")[0],
      incident_time: form.when ? form.when.split("T")[1]?.slice(0, 5) : null,
      location_description: form.location,
      severity: form.severity,
      type: "Near Miss",
      status: "Open",
      reporter_anonymous: form.anonymous,
      reporter_name: form.anonymous ? null : form.reporter_name,
      reporter_contact: form.anonymous ? null : form.reporter_contact,
      reference_number: refNum,
      source: "worker_portal",
    })

    if (insertError) {
      setError("There was an error submitting your report. Please try again.")
      console.error(insertError)
    } else {
      setReferenceNumber(refNum)
      setSubmitted(true)
    }
    setSubmitting(false)
  }

  if (loadingCompany) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <Card className="max-w-md w-full border-slate-800 bg-slate-900">
          <CardContent className="pt-8 pb-8 text-center">
            <AlertTriangle className="h-12 w-12 text-orange-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Company Not Found</h2>
            <p className="text-slate-400 text-sm">
              This reporting link is invalid or the company no longer exists.
              Please contact your employer for a valid reporting link.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <Card className="max-w-md w-full border-green-900/50 bg-green-950/20">
          <CardContent className="pt-8 pb-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-green-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Report Submitted</h2>
            <p className="text-slate-300 mb-6">
              Thank you for helping keep your workplace safe. Your report has been received by the safety team.
            </p>
            <div className="rounded-lg border border-green-800 bg-green-950/50 px-6 py-4 mb-6">
              <p className="text-sm text-slate-400 mb-1">Your reference number</p>
              <p className="text-2xl font-mono font-bold text-green-400">{referenceNumber}</p>
              <p className="text-xs text-slate-500 mt-1">Save this for your records</p>
            </div>
            <p className="text-sm text-slate-500">
              {form.anonymous
                ? "Your report was submitted anonymously."
                : "The safety team may reach out to you for additional information."}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
              <Shield className="h-7 w-7 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white">{company.name}</h1>
          <p className="text-slate-400 mt-1">Safety Incident Report</p>
        </div>

        <Card className="border-slate-800 bg-slate-900">
          <CardHeader>
            <CardTitle className="text-white">Report an Incident or Hazard</CardTitle>
            <CardDescription>
              Help keep your workplace safe by reporting incidents, near misses, and hazards.
              You can report anonymously if you prefer.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-md border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Description */}
              <div className="space-y-2">
                <Label className="text-slate-200">
                  What happened? <span className="text-red-400">*</span>
                </Label>
                <Textarea
                  placeholder="Describe the incident, near miss, or hazard in as much detail as possible..."
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  required
                  className="border-slate-700 bg-slate-800 min-h-[120px]"
                />
              </div>

              {/* When */}
              <div className="space-y-2">
                <Label className="text-slate-200">When did it happen?</Label>
                <Input
                  type="datetime-local"
                  value={form.when}
                  onChange={(e) => setForm((p) => ({ ...p, when: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
                <p className="text-xs text-slate-500">Leave blank if you&apos;re unsure of the exact time</p>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label className="text-slate-200">Where did it happen?</Label>
                <Input
                  placeholder="e.g., 3rd floor, Building B, North parking lot..."
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
              </div>

              {/* Severity */}
              <div className="space-y-2">
                <Label className="text-slate-200">How serious was it?</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "Minor", label: "Minor", desc: "No injury or small injury", color: "border-green-700 bg-green-950/20 text-green-400" },
                    { value: "Serious", label: "Serious", desc: "Could cause significant injury", color: "border-yellow-700 bg-yellow-950/20 text-yellow-400" },
                    { value: "Severe", label: "Severe", desc: "Caused or could cause serious harm", color: "border-orange-700 bg-orange-950/20 text-orange-400" },
                    { value: "Fatal", label: "Life-Threatening", desc: "Involved or could involve fatality", color: "border-red-700 bg-red-950/20 text-red-400" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, severity: opt.value }))}
                      className={`rounded-lg border p-3 text-left transition-all ${
                        form.severity === opt.value
                          ? opt.color + " ring-1 ring-offset-0"
                          : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      <div className="font-medium text-sm">{opt.label}</div>
                      <div className="text-xs mt-0.5 opacity-70">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <Label className="text-slate-200">Photo (optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="border-slate-700 bg-slate-800 file:text-slate-400 file:bg-slate-700 file:border-0 file:rounded file:px-3 file:py-1 file:mr-3 file:text-sm"
                />
              </div>

              {/* Anonymous toggle */}
              <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.anonymous}
                    onChange={(e) => setForm((p) => ({ ...p, anonymous: e.target.checked }))}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  <div>
                    <div className="text-sm font-medium text-white">Submit anonymously</div>
                    <div className="text-xs text-slate-400">Your name and contact info will not be recorded</div>
                  </div>
                </label>
              </div>

              {/* Contact Info (shown when not anonymous) */}
              {!form.anonymous && (
                <div className="space-y-4 rounded-lg border border-slate-700 bg-slate-800/30 p-4">
                  <p className="text-sm text-slate-400">Your information (so we can follow up if needed)</p>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Your Name</Label>
                    <Input
                      placeholder="John Smith"
                      value={form.reporter_name}
                      onChange={(e) => setForm((p) => ({ ...p, reporter_name: e.target.value }))}
                      className="border-slate-700 bg-slate-800"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Contact (phone or email)</Label>
                    <Input
                      placeholder="(555) 555-5555 or your@email.com"
                      value={form.reporter_contact}
                      onChange={(e) => setForm((p) => ({ ...p, reporter_contact: e.target.value }))}
                      className="border-slate-700 bg-slate-800"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 h-12 text-base"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>

              <p className="text-xs text-center text-slate-500">
                Reports are received immediately by the safety team.
                You will receive a reference number upon submission.
              </p>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-600 mt-6">
          Powered by SafetyLog &mdash; OSHA Compliance Software
        </p>
      </div>
    </div>
  )
}
