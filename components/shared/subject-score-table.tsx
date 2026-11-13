import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"

type SubjectScore = {
  subjectId: number
  subjectName: string
  components: { column: string; score: number; maxScore: number }[]
  total: number
  maxTotal: number
}

type SubjectScoreTableProps = {
  subjects: SubjectScore[]
}

export function SubjectScoreTable({ subjects }: SubjectScoreTableProps) {
  if (!subjects.length) return null

  return (
    <>
      {/* Mobile: stacked rows */}
      <div className="divide-y divide-border rounded-md border border-border md:hidden">
        {subjects.map((subj) => (
          <div key={subj.subjectId} className="p-3">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate font-medium">{subj.subjectName}</span>
              <span className="shrink-0 font-semibold">{subj.total}/{subj.maxTotal}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {subj.components.length > 0
                ? subj.components.map((c) => `${c.column} ${c.score}/${c.maxScore}`).join(" · ")
                : "—"}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              {subjects[0]?.components.map((c, i) => (
                <TableHead key={i} className="text-right">{c.column}</TableHead>
              ))}
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Max</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.map((subj) => (
              <TableRow key={subj.subjectId}>
                <TableCell>{subj.subjectName}</TableCell>
                {subj.components.map((c, i) => (
                  <TableCell key={i} className="text-right">{c.score}/{c.maxScore}</TableCell>
                ))}
                {subj.components.length === 0 && (
                  <TableCell className="text-right text-muted-foreground" colSpan={subjects[0]?.components.length || 1}>—</TableCell>
                )}
                <TableCell className="text-right font-medium">{subj.total}</TableCell>
                <TableCell className="text-right text-muted-foreground">{subj.maxTotal}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
