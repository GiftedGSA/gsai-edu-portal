"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectPopup, SelectItem } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Trash2 } from "lucide-react"

type SessionWithTerms = { id: number; name: string; isActive: boolean | null; terms: { id: number; name: string }[] }

type TermsManagerProps = {
  sessions: SessionWithTerms[]
  onCreateTerm: (data: { name: string; sessionId: number }) => Promise<void>
  onDeleteTerm: (id: number) => Promise<void>
}

export function TermsManager({ sessions, onCreateTerm, onDeleteTerm }: TermsManagerProps) {
  const router = useRouter()
  const [selectedSessionId, setSelectedSessionId] = useState("")
  const [termName, setTermName] = useState("")

  const session = sessions.find(s => s.id.toString() === selectedSessionId)
  const terms = session?.terms ?? []

  async function handleCreate() {
    if (!selectedSessionId || !termName) return
    try {
      await onCreateTerm({ name: termName, sessionId: Number(selectedSessionId) })
      toast.success("Term created")
      setTermName("")
      router.refresh()
    } catch (err) { console.error(err); toast.error("Failed to create term") }
  }

  async function handleDelete(termId: number) {
    try {
      await onDeleteTerm(termId)
      toast.success("Term deleted")
      router.refresh()
    } catch (err) { console.error(err); toast.error("Failed to delete term") }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Select Session</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Select value={selectedSessionId} onValueChange={(v) => setSelectedSessionId(v ?? "")}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a session...">
                  {(value) => sessions.find(s => s.id.toString() === value)?.name ?? value}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {sessions.map((s) => (<SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>))}
              </SelectPopup>
            </Select>
            {selectedSessionId && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input placeholder="Term name (e.g. 1st Term)" value={termName} onChange={(e) => setTermName(e.target.value)} />
                  <Button onClick={handleCreate} size="sm">Add</Button>
                </div>
                <div className="space-y-2">
                  {terms.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                      <span className="text-sm">{t.name}</span>
                      <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(t.id)}><Trash2 className="size-3 text-destructive" /></Button>
                    </div>
                  ))}
                  {terms.length === 0 && <p className="text-xs text-muted-foreground">No terms in this session.</p>}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>All Sessions & Terms</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sessions.map((s) => (
              <div key={s.id} className="rounded-md border border-border p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium">{s.name}</span>
                  {s.isActive && <Badge variant="success">Active</Badge>}
                </div>
                <div className="flex flex-wrap gap-1">
                  {s.terms.map((t) => (<Badge key={t.id} variant="secondary">{t.name}</Badge>))}
                  {s.terms.length === 0 && <span className="text-xs text-muted-foreground">No terms</span>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
