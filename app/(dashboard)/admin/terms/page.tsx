import { PageHeader } from "@/components/shared/page-header"
import { TermsManager } from "@/features/admin/components/terms-manager"
import { getSessions } from "@/server/admin/queries"
import { createTerm } from "@/server/admin/creation"
import { deleteTerm } from "@/server/admin/mutations"

export default async function TermsPage() {
  const sessions = await getSessions()

  async function handleCreateTerm(data: { name: string; sessionId: number }) {
    "use server"
    await createTerm(data)
  }

  async function handleDeleteTerm(id: number) {
    "use server"
    await deleteTerm(id)
  }

  return (
    <div>
      <PageHeader title="Terms" description="Manage terms within academic sessions" />
      <TermsManager sessions={sessions} onCreateTerm={handleCreateTerm} onDeleteTerm={handleDeleteTerm} />
    </div>
  )
}
