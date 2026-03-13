"use client"

import { useEffect, useState } from "react"
import { Plus, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { createClient } from "@/lib/supabase"
import { useToast } from "@/components/ui/use-toast"

interface Incident {
  id: string
  incident_date: string
  incident_time: string
  type: string
  severity: string
  status: string
  description: string
  body_part: string | null
  corrective_actions: string | null
  osha_days_away: boolean
  osha_restricted: boolean
  osha_medical: boolean
  osha_loss_consciousness: boolean
  osha_significant: boolean
  workers?: { name: string } | null
  jobsites?: { name: string } | null
}

interface Jobsite {
  id: string
  name: string
}

interface Worker {
  id: string
  name: string
}

function getSeverityVariant(severity: string) {
  switch (severity?.toLowerCase()) {
    case "minor": return "success"
    case "serious": return "warning"
    case "severe": return "orange"
    case "fatal": return "danger"
    default: return "secondary"
  }
}

function getStatusVariant(status: string) {
  switch (status?.toLowerCase()) {
    case "open": return "blue"
    case "investigating": return "warning"
    case "corrective action": return "orange"
    case "closed": return "success"
    default: return "secondary"
  }
}

const INCIDENT_TYPES = ["Injury", "Near Miss", "Property Damage", "Environmental"]
const SEVERITIES = ["Minor", "Serious", "Severe", "Fatal"]
const STATUSES = ["Open", "Investigating", "Corrective Action", "Closed"]

export default function IncidentsPage() {
  const { toast } = useToast()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [jobsites, setJobsites] = useState<Jobsite[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // Filters
  const [filterSeverity, setFilterSeverity] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterDateFrom, setFilterDateFrom] = useState("")
  const [filterDateTo, setFilterDateTo] = useState("")

  // Form state
  const [form, setForm] = useState({
    incident_date: new Date().toISOString().split("T")[0],
    incident_time: "08:00",
    jobsite_id: "",
    worker_id: "",
    type: "Injury",
    severity: "Minor",
    status: "Open",
    description: "",
    body_part: "",
    corrective_actions: "",
    osha_days_away: false,
    osha_restricted: false,
    osha_medical: false,
    osha_loss_consciousness: false,
    osha_significant: false,
  })

  const fetchData = async () => {
    const supabase = createClient()
    let query = supabase
      .from("incidents")
      .select("*, workers(name), jobsites(name)")
      .order("incident_date", { ascending: false })

    if (filterSeverity !== "all") query = query.eq("severity", filterSeverity)
    if (filterStatus !== "all") query = query.eq("status", filterStatus)
    if (filterDateFrom) query = query.gte("incident_date", filterDateFrom)
    if (filterDateTo) query = query.lte("incident_date", filterDateTo)

    const [incidentsRes, jobsitesRes, workersRes] = await Promise.all([
      query,
      supabase.from("jobsites").select("id, name").order("name"),
      supabase.from("workers").select("id, name").order("name"),
    ])

    setIncidents((incidentsRes.data as Incident[]) ?? [])
    setJobsites((jobsitesRes.data as Jobsite[]) ?? [])
    setWorkers((workersRes.data as Worker[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterSeverity, filterStatus, filterDateFrom, filterDateTo])

  const handleFormChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const { error } = await supabase.from("incidents").insert({
      incident_date: form.incident_date,
      incident_time: form.incident_time,
      jobsite_id: form.jobsite_id || null,
      worker_id: form.worker_id || null,
      type: form.type,
      severity: form.severity,
      status: form.status,
      description: form.description,
      body_part: form.type === "Injury" ? form.body_part : null,
      corrective_actions: form.corrective_actions,
      osha_days_away: form.osha_days_away,
      osha_restricted: form.osha_restricted,
      osha_medical: form.osha_medical,
      osha_loss_consciousness: form.osha_loss_consciousness,
      osha_significant: form.osha_significant,
    })

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Incident logged", description: "The incident has been recorded." })
      setDialogOpen(false)
      fetchData()
      // Reset form
      setForm({
        incident_date: new Date().toISOString().split("T")[0],
        incident_time: "08:00",
        jobsite_id: "",
        worker_id: "",
        type: "Injury",
        severity: "Minor",
        status: "Open",
        description: "",
        body_part: "",
        corrective_actions: "",
        osha_days_away: false,
        osha_restricted: false,
        osha_medical: false,
        osha_loss_consciousness: false,
        osha_significant: false,
      })
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Incidents</h1>
          <p className="text-slate-400 mt-1">Log and track all workplace incidents</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="bg-blue-600 hover:bg-blue-500">
          <Plus className="h-4 w-4 mr-2" />
          Log Incident
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-slate-800 bg-slate-900">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <Filter className="h-4 w-4 text-slate-400 mb-2.5" />
            <div className="space-y-1">
              <Label className="text-xs text-slate-400">Severity</Label>
              <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                <SelectTrigger className="w-36 border-slate-700 bg-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  {SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-400">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-44 border-slate-700 bg-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-400">Date From</Label>
              <Input
                type="date"
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
                className="w-40 border-slate-700 bg-slate-800"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-400">Date To</Label>
              <Input
                type="date"
                value={filterDateTo}
                onChange={(e) => setFilterDateTo(e.target.value)}
                className="w-40 border-slate-700 bg-slate-800"
              />
            </div>
            {(filterSeverity !== "all" || filterStatus !== "all" || filterDateFrom || filterDateTo) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterSeverity("all")
                  setFilterStatus("all")
                  setFilterDateFrom("")
                  setFilterDateTo("")
                }}
                className="text-slate-400 hover:text-white mb-0.5"
              >
                Clear filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white text-base">
            {loading ? "Loading..." : `${incidents.length} incident${incidents.length !== 1 ? "s" : ""}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400">Date</TableHead>
                <TableHead className="text-slate-400">Worker</TableHead>
                <TableHead className="text-slate-400">Jobsite</TableHead>
                <TableHead className="text-slate-400">Type</TableHead>
                <TableHead className="text-slate-400">Severity</TableHead>
                <TableHead className="text-slate-400">Status</TableHead>
                <TableHead className="text-slate-400">Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-slate-500 py-12">Loading...</TableCell>
                </TableRow>
              ) : incidents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-slate-500 py-12">
                    No incidents found. Click &quot;Log Incident&quot; to add one.
                  </TableCell>
                </TableRow>
              ) : (
                incidents.map((incident) => (
                  <TableRow key={incident.id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="text-slate-300 text-sm whitespace-nowrap">
                      {new Date(incident.incident_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">{incident.workers?.name ?? "—"}</TableCell>
                    <TableCell className="text-slate-300 text-sm">{incident.jobsites?.name ?? "—"}</TableCell>
                    <TableCell className="text-slate-300 text-sm">{incident.type}</TableCell>
                    <TableCell>
                      <Badge variant={getSeverityVariant(incident.severity) as "success" | "warning" | "orange" | "danger" | "secondary"}>
                        {incident.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(incident.status) as "blue" | "warning" | "orange" | "success" | "secondary"}>
                        {incident.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm max-w-xs truncate">
                      {incident.description}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Incident Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border-slate-800 bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-white">Log New Incident</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={form.incident_date}
                  onChange={(e) => handleFormChange("incident_date", e.target.value)}
                  required
                  className="border-slate-700 bg-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={form.incident_time}
                  onChange={(e) => handleFormChange("incident_time", e.target.value)}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
            </div>

            {/* Jobsite & Worker */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Jobsite</Label>
                <Select value={form.jobsite_id} onValueChange={(v) => handleFormChange("jobsite_id", v)}>
                  <SelectTrigger className="border-slate-700 bg-slate-800">
                    <SelectValue placeholder="Select jobsite" />
                  </SelectTrigger>
                  <SelectContent>
                    {jobsites.map((j) => <SelectItem key={j.id} value={j.id}>{j.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Worker</Label>
                <Select value={form.worker_id} onValueChange={(v) => handleFormChange("worker_id", v)}>
                  <SelectTrigger className="border-slate-700 bg-slate-800">
                    <SelectValue placeholder="Select worker" />
                  </SelectTrigger>
                  <SelectContent>
                    {workers.map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Type & Severity */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Incident Type</Label>
                <Select value={form.type} onValueChange={(v) => handleFormChange("type", v)}>
                  <SelectTrigger className="border-slate-700 bg-slate-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCIDENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Severity</Label>
                <Select value={form.severity} onValueChange={(v) => handleFormChange("severity", v)}>
                  <SelectTrigger className="border-slate-700 bg-slate-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEVERITIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe what happened, where, and any contributing factors..."
                value={form.description}
                onChange={(e) => handleFormChange("description", e.target.value)}
                required
                className="border-slate-700 bg-slate-800 min-h-[100px]"
              />
            </div>

            {/* Body Part (only for Injury) */}
            {form.type === "Injury" && (
              <div className="space-y-2">
                <Label>Body Part Affected</Label>
                <Input
                  placeholder="e.g., Left hand, Lower back, Right knee"
                  value={form.body_part}
                  onChange={(e) => handleFormChange("body_part", e.target.value)}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
            )}

            {/* OSHA Recordability */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-slate-300">OSHA Recordability</Label>
              <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4 space-y-3">
                {[
                  { key: "osha_days_away", label: "Days away from work" },
                  { key: "osha_restricted", label: "Job transfer or restricted duty" },
                  { key: "osha_medical", label: "Medical treatment beyond first aid" },
                  { key: "osha_loss_consciousness", label: "Loss of consciousness" },
                  { key: "osha_significant", label: "Significant injury diagnosed by healthcare professional" },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[key as keyof typeof form] as boolean}
                      onChange={(e) => handleFormChange(key, e.target.checked)}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-700 accent-blue-600"
                    />
                    <span className="text-sm text-slate-300">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => handleFormChange("status", v)}>
                <SelectTrigger className="border-slate-700 bg-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {/* Corrective Actions */}
            <div className="space-y-2">
              <Label>Corrective Actions</Label>
              <Textarea
                placeholder="Describe corrective actions taken or planned..."
                value={form.corrective_actions}
                onChange={(e) => handleFormChange("corrective_actions", e.target.value)}
                className="border-slate-700 bg-slate-800"
              />
            </div>

            {/* Photo Upload */}
            <div className="space-y-2">
              <Label>Photo Evidence</Label>
              <Input
                type="file"
                accept="image/*"
                className="border-slate-700 bg-slate-800 file:text-slate-400 file:bg-slate-700 file:border-0 file:rounded file:px-3 file:py-1 file:mr-3 file:text-sm"
              />
              <p className="text-xs text-slate-500">Photo upload requires Supabase Storage to be configured.</p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="border-slate-700">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-500" disabled={saving}>
                {saving ? "Saving..." : "Log Incident"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
