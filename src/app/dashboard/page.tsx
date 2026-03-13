"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Users, Building2, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createClient } from "@/lib/supabase"

interface Incident {
  id: string
  incident_date: string
  type: string
  severity: string
  status: string
  description: string
  workers?: { name: string } | null
  jobsites?: { name: string } | null
}

function getSeverityBadgeVariant(severity: string) {
  switch (severity?.toLowerCase()) {
    case "minor": return "success"
    case "serious": return "warning"
    case "severe": return "orange"
    case "fatal": return "danger"
    default: return "secondary"
  }
}

function getStatusBadgeVariant(status: string) {
  switch (status?.toLowerCase()) {
    case "open": return "blue"
    case "investigating": return "warning"
    case "corrective action": return "orange"
    case "closed": return "success"
    default: return "secondary"
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    openIncidents: 0,
    monthIncidents: 0,
    totalWorkers: 0,
    totalJobsites: 0,
  })
  const [recentIncidents, setRecentIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()

      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

      const [incidentsRes, openRes, monthRes, workersRes, jobsitesRes] = await Promise.all([
        supabase
          .from("incidents")
          .select("*, workers(name), jobsites(name)")
          .order("incident_date", { ascending: false })
          .limit(10),
        supabase.from("incidents").select("id", { count: "exact" }).eq("status", "Open"),
        supabase
          .from("incidents")
          .select("id", { count: "exact" })
          .gte("incident_date", startOfMonth),
        supabase.from("workers").select("id", { count: "exact" }),
        supabase.from("jobsites").select("id", { count: "exact" }),
      ])

      setRecentIncidents((incidentsRes.data as Incident[]) ?? [])
      setStats({
        openIncidents: openRes.count ?? 0,
        monthIncidents: monthRes.count ?? 0,
        totalWorkers: workersRes.count ?? 0,
        totalJobsites: jobsitesRes.count ?? 0,
      })
      setLoading(false)
    }

    fetchData()
  }, [])

  const statCards = [
    {
      title: "Open Incidents",
      value: stats.openIncidents,
      icon: AlertTriangle,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      description: "Require attention",
    },
    {
      title: "This Month",
      value: stats.monthIncidents,
      icon: TrendingUp,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      description: "Incidents logged",
    },
    {
      title: "Total Workers",
      value: stats.totalWorkers,
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      description: "Active employees",
    },
    {
      title: "Total Jobsites",
      value: stats.totalJobsites,
      icon: Building2,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "Active locations",
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Safety overview and recent activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="border-slate-800 bg-slate-900">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">{card.title}</CardTitle>
                <div className={`rounded-lg p-2 ${card.bg}`}>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">
                  {loading ? "—" : card.value}
                </div>
                <p className="text-xs text-slate-500 mt-1">{card.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Incidents Table */}
      <Card className="border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white">Recent Incidents</CardTitle>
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500 py-12">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : recentIncidents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500 py-12">
                    No incidents logged yet. Stay safe out there!
                  </TableCell>
                </TableRow>
              ) : (
                recentIncidents.map((incident) => (
                  <TableRow key={incident.id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="text-slate-300 text-sm">
                      {new Date(incident.incident_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">
                      {incident.workers?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">
                      {incident.jobsites?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">{incident.type}</TableCell>
                    <TableCell>
                      <Badge variant={getSeverityBadgeVariant(incident.severity) as "success" | "warning" | "orange" | "danger" | "secondary"}>
                        {incident.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(incident.status) as "blue" | "warning" | "orange" | "success" | "secondary"}>
                        {incident.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
