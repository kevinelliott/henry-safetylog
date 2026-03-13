"use client"

import { useEffect, useState } from "react"
import { Download, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

interface Incident {
  id: string
  incident_date: string
  type: string
  severity: string
  description: string
  body_part: string | null
  osha_days_away: boolean
  osha_restricted: boolean
  osha_medical: boolean
  osha_loss_consciousness: boolean
  osha_significant: boolean
  workers?: { name: string; job_title: string | null } | null
  jobsites?: { name: string } | null
}

function isOshaRecordable(incident: Incident) {
  return (
    incident.osha_days_away ||
    incident.osha_restricted ||
    incident.osha_medical ||
    incident.osha_loss_consciousness ||
    incident.osha_significant
  )
}

function getClassification(incident: Incident) {
  if (incident.severity === "Fatal") return "Fatality"
  if (incident.osha_days_away) return "Days Away"
  if (incident.osha_restricted) return "Restricted"
  if (incident.osha_medical) return "Other Recordable"
  return "Other Recordable"
}

export default function Osha300Page() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState(new Date().getFullYear().toString())

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString())

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const supabase = createClient()
      const { data } = await supabase
        .from("incidents")
        .select("*, workers(name, job_title), jobsites(name)")
        .gte("incident_date", `${year}-01-01`)
        .lte("incident_date", `${year}-12-31`)
        .order("incident_date", { ascending: true })

      const recordable = ((data as Incident[]) ?? []).filter(isOshaRecordable)
      setIncidents(recordable)
      setLoading(false)
    }
    fetchData()
  }, [year])

  // Summary stats
  const summary = {
    injuries: incidents.filter((i) => i.type === "Injury").length,
    illnesses: 0,
    fatalities: incidents.filter((i) => i.severity === "Fatal").length,
    daysAway: incidents.filter((i) => i.osha_days_away).length,
    restricted: incidents.filter((i) => i.osha_restricted).length,
    otherRecordable: incidents.filter(
      (i) => !i.osha_days_away && !i.osha_restricted && i.type !== "Fatal"
    ).length,
  }

  const exportToCsv = () => {
    const headers = [
      "Case #",
      "Employee Name",
      "Job Title",
      "Date",
      "Where Event Occurred",
      "Describe Injury/Illness",
      "Classification",
      "Days Away",
      "Days Restricted",
      "Type",
    ]
    const rows = incidents.map((incident, idx) => [
      idx + 1,
      incident.workers?.name ?? "Unknown",
      incident.workers?.job_title ?? "",
      incident.incident_date,
      incident.jobsites?.name ?? "",
      incident.description,
      getClassification(incident),
      incident.osha_days_away ? "Y" : "N",
      incident.osha_restricted ? "Y" : "N",
      incident.type,
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `OSHA-300-Log-${year}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">OSHA 300 Log</h1>
          <p className="text-slate-400 mt-1">Log of Work-Related Injuries and Illnesses</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-28 border-slate-700 bg-slate-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={exportToCsv} variant="outline" className="border-slate-700 text-slate-300">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary Cards (OSHA 300A style) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Total Injuries", value: summary.injuries },
          { label: "Total Illnesses", value: summary.illnesses },
          { label: "Fatalities", value: summary.fatalities, warn: summary.fatalities > 0 },
          { label: "Days Away", value: summary.daysAway },
          { label: "Job Transfer", value: summary.restricted },
          { label: "Other Recordable", value: summary.otherRecordable },
        ].map((stat) => (
          <Card
            key={stat.label}
            className={`border-slate-800 ${stat.warn ? "bg-red-950/30 border-red-900" : "bg-slate-900"}`}
          >
            <CardContent className="pt-4 pb-4">
              <div className={`text-2xl font-bold ${stat.warn ? "text-red-400" : "text-white"}`}>
                {stat.value}
              </div>
              <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Official-looking header */}
      <Card className="border-slate-700 bg-slate-900">
        <CardHeader className="border-b border-slate-700 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText className="h-5 w-5 text-blue-400" />
                <CardTitle className="text-white">OSHA&apos;s Form 300</CardTitle>
              </div>
              <p className="text-sm text-slate-400">
                Log of Work-Related Injuries and Illnesses — Calendar Year {year}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                You must record information about every work-related injury or illness that involves loss of consciousness, restricted work activity or job transfer, days away from work, or medical treatment beyond first aid.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700 hover:bg-transparent">
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(A) Case #</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(B) Employee Name</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(C) Job Title</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(D) Date</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(E) Where Event Occurred</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(F) Describe Injury/Illness</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap text-center">Death</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap text-center">Days Away</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap text-center">Restricted</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap text-center">Other Rec.</TableHead>
                  <TableHead className="text-slate-400 text-xs whitespace-nowrap">(M) Injury Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center text-slate-500 py-12">Loading...</TableCell>
                  </TableRow>
                ) : incidents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center text-slate-500 py-12">
                      No OSHA-recordable incidents for {year}.
                    </TableCell>
                  </TableRow>
                ) : (
                  incidents.map((incident, idx) => (
                    <TableRow key={incident.id} className="border-slate-700 hover:bg-slate-800/50">
                      <TableCell className="text-slate-300 text-xs font-mono">{idx + 1}</TableCell>
                      <TableCell className="text-slate-300 text-xs whitespace-nowrap">
                        {incident.workers?.name ?? "Unknown"}
                      </TableCell>
                      <TableCell className="text-slate-300 text-xs">{incident.workers?.job_title ?? "—"}</TableCell>
                      <TableCell className="text-slate-300 text-xs whitespace-nowrap">
                        {new Date(incident.incident_date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-slate-300 text-xs">{incident.jobsites?.name ?? "—"}</TableCell>
                      <TableCell className="text-slate-300 text-xs max-w-[200px]">
                        <div className="truncate" title={incident.description}>
                          {incident.description}
                          {incident.body_part ? ` (${incident.body_part})` : ""}
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {incident.severity === "Fatal" ? (
                          <span className="text-red-400 font-bold">✓</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {incident.osha_days_away ? (
                          <span className="text-orange-400 font-bold">✓</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {incident.osha_restricted ? (
                          <span className="text-yellow-400 font-bold">✓</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {incident.osha_medical || incident.osha_loss_consciousness || incident.osha_significant ? (
                          <span className="text-blue-400 font-bold">✓</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-slate-300 text-xs">{incident.type}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* OSHA 300A Annual Summary */}
      <Card className="border-slate-700 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white text-base">OSHA 300A Annual Summary — {year}</CardTitle>
          <p className="text-xs text-slate-400">
            This summary must be posted at your establishment from February 1 through April 30 of the following year.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="border border-slate-700 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Total deaths</div>
              <div className="text-2xl font-bold text-white">{summary.fatalities}</div>
            </div>
            <div className="border border-slate-700 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Cases with days away from work</div>
              <div className="text-2xl font-bold text-white">{summary.daysAway}</div>
            </div>
            <div className="border border-slate-700 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Cases with job transfer or restriction</div>
              <div className="text-2xl font-bold text-white">{summary.restricted}</div>
            </div>
            <div className="border border-slate-700 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Other recordable cases</div>
              <div className="text-2xl font-bold text-white">{summary.otherRecordable}</div>
            </div>
            <div className="border border-slate-700 rounded p-4">
              <div className="text-xs text-slate-400 mb-1">Total recordable cases</div>
              <div className="text-2xl font-bold text-white">{incidents.length}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
