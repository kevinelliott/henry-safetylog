"use client"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase"
import { useToast } from "@/components/ui/use-toast"

interface Worker {
  id: string
  name: string
  job_title: string | null
  email: string | null
  phone: string | null
  jobsite_id: string | null
  status: string
  hired_date: string | null
  jobsites?: { name: string } | null
  incident_count?: number
}

interface Jobsite {
  id: string
  name: string
}

export default function WorkersPage() {
  const { toast } = useToast()
  const [workers, setWorkers] = useState<Worker[]>([])
  const [jobsites, setJobsites] = useState<Jobsite[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null)
  const [deletingWorker, setDeletingWorker] = useState<Worker | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: "",
    job_title: "",
    email: "",
    phone: "",
    jobsite_id: "",
    status: "Active",
    hired_date: "",
  })

  const fetchData = async () => {
    const supabase = createClient()
    const [workersRes, jobsitesRes] = await Promise.all([
      supabase
        .from("workers")
        .select("*, jobsites(name)")
        .order("name"),
      supabase.from("jobsites").select("id, name").order("name"),
    ])

    // Get incident counts
    const workersData = (workersRes.data as Worker[]) ?? []
    if (workersData.length > 0) {
      const workerIds = workersData.map((w) => w.id)
      const { data: incidentData } = await supabase
        .from("incidents")
        .select("worker_id")
        .in("worker_id", workerIds)

      const countMap: Record<string, number> = {}
      ;(incidentData ?? []).forEach((inc: { worker_id: string }) => {
        countMap[inc.worker_id] = (countMap[inc.worker_id] ?? 0) + 1
      })

      workersData.forEach((w) => {
        w.incident_count = countMap[w.id] ?? 0
      })
    }

    setWorkers(workersData)
    setJobsites((jobsitesRes.data as Jobsite[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openAddDialog = () => {
    setEditingWorker(null)
    setForm({
      name: "",
      job_title: "",
      email: "",
      phone: "",
      jobsite_id: "",
      status: "Active",
      hired_date: "",
    })
    setDialogOpen(true)
  }

  const openEditDialog = (worker: Worker) => {
    setEditingWorker(worker)
    setForm({
      name: worker.name,
      job_title: worker.job_title ?? "",
      email: worker.email ?? "",
      phone: worker.phone ?? "",
      jobsite_id: worker.jobsite_id ?? "",
      status: worker.status,
      hired_date: worker.hired_date ?? "",
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const payload = {
      name: form.name,
      job_title: form.job_title || null,
      email: form.email || null,
      phone: form.phone || null,
      jobsite_id: form.jobsite_id || null,
      status: form.status,
      hired_date: form.hired_date || null,
    }

    let error
    if (editingWorker) {
      const res = await supabase.from("workers").update(payload).eq("id", editingWorker.id)
      error = res.error
    } else {
      const res = await supabase.from("workers").insert(payload)
      error = res.error
    }

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({
        title: editingWorker ? "Worker updated" : "Worker added",
        description: `${form.name} has been ${editingWorker ? "updated" : "added"}.`,
      })
      setDialogOpen(false)
      fetchData()
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingWorker) return
    const supabase = createClient()
    const { error } = await supabase.from("workers").delete().eq("id", deletingWorker.id)
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Worker removed", description: `${deletingWorker.name} has been removed.` })
      setDeleteDialogOpen(false)
      fetchData()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Workers</h1>
          <p className="text-slate-400 mt-1">Manage your workforce</p>
        </div>
        <Button onClick={openAddDialog} className="bg-blue-600 hover:bg-blue-500">
          <Plus className="h-4 w-4 mr-2" />
          Add Worker
        </Button>
      </div>

      <Card className="border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white text-base">
            {loading ? "Loading..." : `${workers.length} worker${workers.length !== 1 ? "s" : ""}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400">Name</TableHead>
                <TableHead className="text-slate-400">Job Title</TableHead>
                <TableHead className="text-slate-400">Jobsite</TableHead>
                <TableHead className="text-slate-400">Contact</TableHead>
                <TableHead className="text-slate-400">Status</TableHead>
                <TableHead className="text-slate-400 text-center">Incidents</TableHead>
                <TableHead className="text-slate-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-slate-500 py-12">Loading...</TableCell>
                </TableRow>
              ) : workers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-slate-500 py-12">
                    No workers yet. Add your first worker to get started.
                  </TableCell>
                </TableRow>
              ) : (
                workers.map((worker) => (
                  <TableRow key={worker.id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="text-slate-200 font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 text-sm font-semibold">
                          {worker.name[0]?.toUpperCase()}
                        </div>
                        {worker.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">{worker.job_title ?? "—"}</TableCell>
                    <TableCell className="text-slate-400 text-sm">{worker.jobsites?.name ?? "—"}</TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      <div>{worker.email ?? "—"}</div>
                      {worker.phone && <div className="text-xs text-slate-500">{worker.phone}</div>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={worker.status === "Active" ? "success" : "secondary"}>
                        {worker.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {(worker.incident_count ?? 0) > 0 ? (
                        <Badge
                          variant={(worker.incident_count ?? 0) >= 3 ? "danger" : (worker.incident_count ?? 0) >= 2 ? "warning" : "secondary"}
                        >
                          {worker.incident_count}
                        </Badge>
                      ) : (
                        <span className="text-slate-600 text-sm">0</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(worker)}
                          className="h-8 w-8 text-slate-400 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingWorker(worker)
                            setDeleteDialogOpen(true)
                          }}
                          className="h-8 w-8 text-slate-400 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md border-slate-800 bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingWorker ? "Edit Worker" : "Add New Worker"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input
                placeholder="John Smith"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="border-slate-700 bg-slate-800"
              />
            </div>
            <div className="space-y-2">
              <Label>Job Title</Label>
              <Input
                placeholder="Ironworker, Electrician, Foreman..."
                value={form.job_title}
                onChange={(e) => setForm((p) => ({ ...p, job_title: e.target.value }))}
                className="border-slate-700 bg-slate-800"
              />
            </div>
            <div className="space-y-2">
              <Label>Assigned Jobsite</Label>
              <Select value={form.jobsite_id} onValueChange={(v) => setForm((p) => ({ ...p, jobsite_id: v }))}>
                <SelectTrigger className="border-slate-700 bg-slate-800">
                  <SelectValue placeholder="Select jobsite" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No jobsite</SelectItem>
                  {jobsites.map((j) => <SelectItem key={j.id} value={j.id}>{j.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="worker@company.com"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  placeholder="(555) 555-5555"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hire Date</Label>
                <Input
                  type="date"
                  value={form.hired_date}
                  onChange={(e) => setForm((p) => ({ ...p, hired_date: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="flex h-10 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="border-slate-700">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-500" disabled={saving}>
                {saving ? "Saving..." : editingWorker ? "Update" : "Add Worker"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm border-slate-800 bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-white">Remove Worker</DialogTitle>
          </DialogHeader>
          <p className="text-slate-400 text-sm">
            Are you sure you want to remove <strong className="text-white">{deletingWorker?.name}</strong>?
            Their incident history will be retained.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-slate-700">
              Cancel
            </Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-500">
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
