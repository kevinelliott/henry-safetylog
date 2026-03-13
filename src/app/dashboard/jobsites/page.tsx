"use client"

import { useEffect, useState } from "react"
import { Plus, Pencil, Trash2, MapPin } from "lucide-react"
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

interface Jobsite {
  id: string
  name: string
  address: string | null
  city: string | null
  state: string | null
  status: string
  created_at: string
}

const STATUSES = ["Active", "Inactive", "Completed"]

export default function JobsitesPage() {
  const { toast } = useToast()
  const [jobsites, setJobsites] = useState<Jobsite[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editingJobsite, setEditingJobsite] = useState<Jobsite | null>(null)
  const [deletingJobsite, setDeletingJobsite] = useState<Jobsite | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    status: "Active",
  })

  const fetchJobsites = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("jobsites")
      .select("*")
      .order("name")
    setJobsites((data as Jobsite[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchJobsites()
  }, [])

  const openAddDialog = () => {
    setEditingJobsite(null)
    setForm({ name: "", address: "", city: "", state: "", status: "Active" })
    setDialogOpen(true)
  }

  const openEditDialog = (jobsite: Jobsite) => {
    setEditingJobsite(jobsite)
    setForm({
      name: jobsite.name,
      address: jobsite.address ?? "",
      city: jobsite.city ?? "",
      state: jobsite.state ?? "",
      status: jobsite.status,
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const payload = {
      name: form.name,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      status: form.status,
    }

    let error
    if (editingJobsite) {
      const res = await supabase.from("jobsites").update(payload).eq("id", editingJobsite.id)
      error = res.error
    } else {
      const res = await supabase.from("jobsites").insert(payload)
      error = res.error
    }

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({
        title: editingJobsite ? "Jobsite updated" : "Jobsite added",
        description: `${form.name} has been ${editingJobsite ? "updated" : "added"}.`,
      })
      setDialogOpen(false)
      fetchJobsites()
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deletingJobsite) return
    const supabase = createClient()
    const { error } = await supabase.from("jobsites").delete().eq("id", deletingJobsite.id)
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Jobsite deleted", description: `${deletingJobsite.name} has been removed.` })
      setDeleteDialogOpen(false)
      fetchJobsites()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Jobsites</h1>
          <p className="text-slate-400 mt-1">Manage your work locations</p>
        </div>
        <Button onClick={openAddDialog} className="bg-blue-600 hover:bg-blue-500">
          <Plus className="h-4 w-4 mr-2" />
          Add Jobsite
        </Button>
      </div>

      <Card className="border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white text-base">
            {loading ? "Loading..." : `${jobsites.length} jobsite${jobsites.length !== 1 ? "s" : ""}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400">Name</TableHead>
                <TableHead className="text-slate-400">Address</TableHead>
                <TableHead className="text-slate-400">City</TableHead>
                <TableHead className="text-slate-400">State</TableHead>
                <TableHead className="text-slate-400">Status</TableHead>
                <TableHead className="text-slate-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500 py-12">Loading...</TableCell>
                </TableRow>
              ) : jobsites.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500 py-12">
                    No jobsites yet. Add your first jobsite to get started.
                  </TableCell>
                </TableRow>
              ) : (
                jobsites.map((jobsite) => (
                  <TableRow key={jobsite.id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="text-slate-200 font-medium">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        {jobsite.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">{jobsite.address ?? "—"}</TableCell>
                    <TableCell className="text-slate-400 text-sm">{jobsite.city ?? "—"}</TableCell>
                    <TableCell className="text-slate-400 text-sm">{jobsite.state ?? "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          jobsite.status === "Active"
                            ? "success"
                            : jobsite.status === "Completed"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {jobsite.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(jobsite)}
                          className="h-8 w-8 text-slate-400 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingJobsite(jobsite)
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
              {editingJobsite ? "Edit Jobsite" : "Add New Jobsite"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Jobsite Name *</Label>
              <Input
                placeholder="Main Street Construction"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
                className="border-slate-700 bg-slate-800"
              />
            </div>
            <div className="space-y-2">
              <Label>Street Address</Label>
              <Input
                placeholder="123 Main Street"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="border-slate-700 bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  placeholder="Denver"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  placeholder="CO"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                  maxLength={2}
                  className="border-slate-700 bg-slate-800"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="border-slate-700">
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-500" disabled={saving}>
                {saving ? "Saving..." : editingJobsite ? "Update" : "Add Jobsite"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm border-slate-800 bg-slate-900">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Jobsite</DialogTitle>
          </DialogHeader>
          <p className="text-slate-400 text-sm">
            Are you sure you want to delete <strong className="text-white">{deletingJobsite?.name}</strong>?
            This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-slate-700">
              Cancel
            </Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-500">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
