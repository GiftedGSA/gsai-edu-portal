"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { DataTable } from "@/components/shared/data-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogTrigger, DialogPopup, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { type ColumnDef } from "@tanstack/react-table"
import { Eye } from "lucide-react"
import { toast } from "sonner"

type ResultRow = {
  id: number
  student: { firstName: string; lastName: string }
  class: { name: string }
  term: { name: string }
  classTeacherComment: string | null
  status: string
}

type ResultsApprovalProps = {
  pendingResults: ResultRow[]
  approvedResults: ResultRow[]
  onApprove: (reportCardId: number, comment: string) => Promise<void>
  onReject: (reportCardId: number) => Promise<void>
}

export function ResultsApproval({ pendingResults, approvedResults, onApprove, onReject }: ResultsApprovalProps) {
  const router = useRouter()
  const [selectedResult, setSelectedResult] = useState<ResultRow | null>(null)
  const [adminComment, setAdminComment] = useState("")

  async function handleApprove() {
    if (!selectedResult) return
    try { await onApprove(selectedResult.id, adminComment); toast.success("Result approved"); setSelectedResult(null); setAdminComment(""); router.refresh() }
    catch (err) { console.error(err); toast.error("Failed to approve result") }
  }

  async function handleReject(id: number) {
    try { await onReject(id); toast.success("Result rejected - returned to draft"); router.refresh() }
    catch (err) { console.error(err); toast.error("Failed to reject result") }
  }

  const pendingColumns: ColumnDef<ResultRow>[] = [
    { header: "Student", cell: ({ row }) => `${row.original.student.firstName} ${row.original.student.lastName}` },
    { accessorKey: "class.name", header: "Class" },
    { header: "Teacher Comment", cell: ({ row }) => row.original.classTeacherComment ?? "—" },
    { header: "Status", cell: () => <Badge variant="warning">Submitted</Badge> },
    { id: "actions", header: "Actions", cell: ({ row }) => (
      <Dialog>
        <DialogTrigger render={<span />} nativeButton={false}>
          <Button variant="outline" size="xs" onClick={() => { setSelectedResult(row.original); setAdminComment("") }}><Eye className="size-3 mr-1" /> View</Button>
        </DialogTrigger>
        <DialogPopup>
          <DialogHeader><DialogTitle>Review Result</DialogTitle><DialogDescription>{row.original.student.firstName} {row.original.student.lastName} - {row.original.class.name}</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label>Teacher Comment</Label><p className="text-sm text-muted-foreground">{row.original.classTeacherComment ?? "No comment"}</p></div>
            <div><Label>Admin Comment</Label><Input value={adminComment} onChange={(e) => setAdminComment(e.target.value)} placeholder="Add approval comment..." /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => handleReject(row.original.id)}>Reject</Button><Button onClick={handleApprove}>Approve</Button></DialogFooter>
        </DialogPopup>
      </Dialog>
    )},
  ]

  const approvedColumns: ColumnDef<ResultRow>[] = [
    { header: "Student", cell: ({ row }) => `${row.original.student.firstName} ${row.original.student.lastName}` },
    { accessorKey: "class.name", header: "Class" },
    { header: "Status", cell: () => <Badge variant="success">Approved</Badge> },
  ]

  return (
    <Tabs defaultValue="pending">
      <TabsList><TabsTrigger value="pending">Pending ({pendingResults.length})</TabsTrigger><TabsTrigger value="approved">Approved ({approvedResults.length})</TabsTrigger></TabsList>
      <TabsContent value="pending"><DataTable columns={pendingColumns} data={pendingResults} searchKey="student.firstName" searchPlaceholder="Search student..." /></TabsContent>
      <TabsContent value="approved"><DataTable columns={approvedColumns} data={approvedResults} searchKey="student.firstName" searchPlaceholder="Search student..." /></TabsContent>
    </Tabs>
  )
}
