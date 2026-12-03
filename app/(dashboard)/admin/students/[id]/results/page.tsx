import Link from "next/link"
import { notFound } from "next/navigation"
import { auth } from "@/auth"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DownloadResultPdfButton } from "@/features/admin/components/download-result-pdf-button"
import { getStudentById } from "@/server/admin/queries"
import { getPublishedResults } from "@/server/student/queries"
import { getStudentReportCard } from "@/server/student/results"

export default async function AdminStudentResultsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const studentId = Number(id)

  if (!studentId) notFound()

  const student = await getStudentById(studentId)

  if (!student) notFound()

  const results = await getPublishedResults(studentId)

  async function handleGetReportCard(selectedStudentId: number, termId: number) {
    "use server"
    const session = await auth()
    if (session?.user?.type !== "admin") {
      throw new Error("Unauthorized")
    }

    return getStudentReportCard(selectedStudentId, termId)
  }

  return (
    <div>
      <PageHeader
        title={`${student.firstName} ${student.lastName} Results`}
        description={`Admission No: ${student.admissionNo}`}
      >
        <Link href={`/admin/students/${studentId}`}>
          <Button variant="outline" size="sm">
            Back to Student
          </Button>
        </Link>
      </PageHeader>

      {results.length > 0 ? (
        <div className="grid gap-3">
          {results.map((result) => (
            <Card key={result.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{result.term.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {result.term.session?.name} · {result.class.name}
                  </p>
                </div>
                <DownloadResultPdfButton
                  studentId={studentId}
                  termId={result.term.id}
                  onGetReportCard={handleGetReportCard}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No approved results"
          description="Approved results will appear here."
        />
      )}
    </div>
  )
}
