"use client"

import { useState, useCallback, useMemo } from "react"
import { Download, ArrowUpDown } from "lucide-react"
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "@/components/ui/select"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { ScoreSheetData } from "@/server/teacher/queries"

type ScoreSheetProps = {
  classes: { id: number; name: string }[]
  terms: { id: number; name: string }[]
  onLoad: (
    classId: number,
    termId: number
  ) => Promise<ScoreSheetData | null>
  onPositions: (
    classId: number,
    termId: number
  ) => Promise<Record<number, number>>
}

type ScoreSheetRow = {
  studentId: number
  name: string
  scores: ScoreSheetData["students"][number]["scores"]
  grandTotal: number
  average: number
  position: number | string
}

const stickyClasses =
  "sticky left-0 z-10 border-r border-border bg-card shadow-[6px_0_10px_-6px_rgba(0,0,0,0.15)] dark:shadow-none"

export function ScoreSheet({
  classes,
  terms,
  onLoad,
  onPositions,
}: ScoreSheetProps) {
  const [selectedClassId, setSelectedClassId] = useState("")
  const [selectedTermId, setSelectedTermId] = useState("")
  const [data, setData] = useState<ScoreSheetData | null>(null)
  const [positions, setPositions] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(false)
  const [sorting, setSorting] = useState<SortingState>([])

  const classId = Number(selectedClassId)
  const termId = Number(selectedTermId)

  async function loadScoreSheet() {
    if (!classId || !termId) return
    setLoading(true)
    try {
      const [sheet, pos] = await Promise.all([
        onLoad(classId, termId),
        onPositions(classId, termId),
      ])
      if (sheet) setData(sheet)
      setPositions(pos)
    } catch (err) {
      console.error(err); toast.error("Failed to load score sheet")
    } finally {
      setLoading(false)
    }
  }

  const subjectCount = data?.subjects.length ?? 0

  function getStudentTotal(studentId: number): number {
    if (!data) return 0
    return data.subjects.reduce((sum, sub) => {
      return sum + (data.students.find((s) => s.studentId === studentId)?.scores?.[sub.id] ?? 0)
    }, 0)
  }

  function getStudentAverage(studentId: number): number {
    if (!data || subjectCount === 0) return 0
    const total = getStudentTotal(studentId)
    return Math.round((total / subjectCount) * 100) / 100
  }

  const rows: ScoreSheetRow[] = useMemo(() => {
    if (!data) return []
    return data.students.map((s) => ({
      studentId: s.studentId,
      name: `${s.lastName}, ${s.firstName}`,
      scores: s.scores,
      grandTotal: getStudentTotal(s.studentId),
      average: getStudentAverage(s.studentId),
      position: positions[s.studentId] ?? "-",
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, positions])

  const columns = useMemo<ColumnDef<ScoreSheetRow>[]>(() => {
    if (!data) return []
    return [
      {
        id: "student",
        header: () => (
          <span className="inline-flex items-center gap-1">
            Student <ArrowUpDown className="size-3 opacity-50" />
          </span>
        ),
        accessorFn: (row) => row.name,
        cell: (info) => <span className="font-medium">{info.getValue<string>()}</span>,
      },
      ...data.subjects.map((sub) => ({
        id: `subject-${sub.id}`,
        header: () => (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            {sub.subjectName} <ArrowUpDown className="size-3 opacity-50" />
          </span>
        ),
        accessorFn: (row: ScoreSheetRow) => row.scores[sub.id] ?? 0,
        cell: ({ row }: { row: { original: ScoreSheetRow } }) =>
          row.original.scores[sub.id]?.toString() ?? "-",
      })),
      {
        id: "grandTotal",
        header: () => (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            Grand Total <ArrowUpDown className="size-3 opacity-50" />
          </span>
        ),
        accessorFn: (row) => row.grandTotal,
        cell: ({ row }) => <span className="font-semibold">{row.original.grandTotal}</span>,
      },
      {
        id: "average",
        header: () => (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            Average <ArrowUpDown className="size-3 opacity-50" />
          </span>
        ),
        accessorFn: (row) => row.average,
        cell: ({ row }) => row.original.average.toFixed(1),
      },
      {
        id: "position",
        header: () => (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            Position <ArrowUpDown className="size-3 opacity-50" />
          </span>
        ),
        accessorFn: (row) => (typeof row.position === "number" ? row.position : 0),
        cell: ({ row }) => <span className="font-semibold">{row.original.position}</span>,
      },
    ]
  }, [data])

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: { sorting },
  })

  const handleExportCSV = useCallback(() => {
    if (!data) return

    const headers = [
      "Student",
      ...data.subjects.map((s) => s.subjectName),
      "Grand Total",
      "Average",
      "Position",
    ]

    const rows = data.students.map((student) => {
      const grandTotal = getStudentTotal(student.studentId)
      const average = getStudentAverage(student.studentId)
      const position = positions[student.studentId] ?? "-"
      const name = `${student.lastName}, ${student.firstName}`
      const scores = data.subjects.map((sub) => student.scores[sub.id]?.toString() ?? "")
      return [
        name,
        ...scores,
        grandTotal.toString(),
        average.toFixed(1),
        position.toString(),
      ]
    })

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `score-sheet-${classId}-${termId}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [data, positions, classId, termId])

  const tableRows = table.getRowModel().rows

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Select Class & Term</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <Select
              value={selectedClassId}
              onValueChange={(v) => setSelectedClassId(v ?? "")}
            >
              <SelectTrigger className="w-full lg:w-64">
                <SelectValue placeholder="Select class...">
                  {(value) => classes.find((c) => c.id.toString() === value)?.name ?? value}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <Select
              value={selectedTermId}
              onValueChange={(v) => setSelectedTermId(v ?? "")}
            >
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Select term...">
                  {(value) => terms.find((t) => t.id.toString() === value)?.name ?? value}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {terms.map((t) => (
                  <SelectItem key={t.id} value={t.id.toString()}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <Button onClick={loadScoreSheet} disabled={loading} className="w-full lg:w-auto">
              {loading ? "Loading..." : "Load Score Sheet"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {data && data.students.length > 0 && (
        <Card>
          <CardHeader className="flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Score Sheet</CardTitle>
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="w-full sm:w-auto">
              <Download className="size-4 mr-2" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            {/* Mobile: card-per-student from the same TanStack row model */}
            <div className="space-y-3 md:hidden">
              {tableRows.map((row) => (
                <div key={row.original.studentId} className="rounded-md border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-medium">{row.original.name}</p>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
                      #{row.original.position}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {data.subjects.map((sub) => (
                      <div key={sub.id} className="rounded border border-border/60 p-1.5 text-center">
                        <p className="truncate text-[10px] text-muted-foreground" title={sub.subjectName}>
                          {sub.subjectName}
                        </p>
                        <p className="text-sm font-medium">
                          {row.original.scores[sub.id]?.toString() ?? "-"}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-2 text-xs">
                    <div>
                      <span className="block text-muted-foreground">Total</span>
                      <span className="font-semibold">{row.original.grandTotal}</span>
                    </div>
                    <div>
                      <span className="block text-muted-foreground">Average</span>
                      <span className="font-semibold">{row.original.average.toFixed(1)}</span>
                    </div>
                    <div>
                      <span className="block text-muted-foreground">Position</span>
                      <span className="font-semibold">{row.original.position}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: TanStack table */}
            <div className="hidden overflow-x-auto scrollbar-thin md:block">
              <Table className="min-w-[720px] table-mobile-compact">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            header.column.id === "student" && stickyClasses,
                            header.column.id !== "student" &&
                              "text-center whitespace-nowrap border-l",
                            header.column.getCanSort() && "cursor-pointer select-none"
                          )}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {tableRows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            cell.column.id === "student" && stickyClasses,
                            cell.column.id !== "student" &&
                              "text-center whitespace-nowrap border-l"
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {data && data.students.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No students found in this class or no scores recorded yet.
          </CardContent>
        </Card>
      )}
    </div>
  )
}
