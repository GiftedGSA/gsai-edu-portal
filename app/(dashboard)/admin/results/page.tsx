import { auth } from "@/auth"
import { db } from "@/lib/db"
import { reportCard } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { PageHeader } from "@/components/shared/page-header"
import { ResultsApproval } from "@/features/admin/components/results-approval"
import { getPendingResults } from "@/server/admin/result"
import { approveResult, rejectResult } from "@/server/admin/result"

export default async function AdminResultsPage() {
  const session = await auth()
  const adminId = Number(session?.user?.id)

  const pending = await getPendingResults()
  const approved = await db.query.reportCard.findMany({
    where: eq(reportCard.status, "approved"),
    with: { student: true, class: true, term: true },
  })

  async function handleApprove(reportCardId: number, comment: string) {
    "use server"
    await approveResult(reportCardId, adminId, comment)
  }

  async function handleReject(reportCardId: number) {
    "use server"
    await rejectResult(reportCardId)
  }

  return (
    <div>
      <PageHeader title="Results" description="Approve or reject submitted results" />
      <ResultsApproval pendingResults={pending} approvedResults={approved} onApprove={handleApprove} onReject={handleReject} />
    </div>
  )
}
