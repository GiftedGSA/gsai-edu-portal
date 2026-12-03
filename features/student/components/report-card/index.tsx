"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Loader2, Printer } from "lucide-react"
import { toast } from "sonner"
import { getGrade, getRemark } from "@/lib/grades"
import { PerformanceChart } from "./performance-chart"
import { PrintableReportSheet } from "./printable-sheet"
import {
  downloadReportCardPdf,
  getReportCardFileName,
  PDF_SHEET_WIDTH,
} from "./export-pdf"
import type { ReportCardProps } from "./types"

export function ReportCard({
  report,
  subjects,
  totalScore,
  totalMax,
  position,
  totalStudents,
  classTeacherName,
  attendancePresent,
  attendanceTotal,
}: ReportCardProps) {
  const printRef = useRef<HTMLDivElement>(null)
  const pdfRef = useRef<HTMLDivElement>(null)
  const [isExporting, setIsExporting] = useState(false)
  const average = subjects.length > 0 ? totalScore / subjects.length : 0
  const averagePct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0
  const overallGrade = getGrade(totalScore, totalMax)
  const attendancePct = attendanceTotal > 0 ? Math.round((attendancePresent / attendanceTotal) * 100) : 0

  const printableProps = {
    report,
    subjects,
    totalScore,
    totalMax,
    position,
    totalStudents,
    classTeacherName,
    attendancePresent,
    attendanceTotal,
  }

  function handlePrint() {
    window.print()
  }

  async function handleExport() {
    const sheet = pdfRef.current
    if (!sheet || isExporting) return

    setIsExporting(true)

    try {
      await downloadReportCardPdf(sheet, getReportCardFileName(report))
    } catch (error) {
      console.error("Failed to export report card PDF", error)
      toast.error("Could not export the report card PDF")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 no-print mb-4">
        <h1 className="text-2xl font-semibold">Report Card</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="size-3 mr-1" /> Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="size-3 mr-1 animate-spin" />
            ) : (
              <Download className="size-3 mr-1" />
            )}
            {isExporting ? "Exporting..." : "Export PDF"}
          </Button>
        </div>
      </div>

      {/* Mobile: responsive summary */}
      <div className="mb-6 space-y-4 md:hidden">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Total Score</p>
            <p className="text-lg font-bold">{totalScore}/{totalMax}</p>
            <p className="text-xs text-muted-foreground">{averagePct}%</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Average</p>
            <p className="text-lg font-bold">{average.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Grade: {overallGrade}</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Position</p>
            <p className="text-lg font-bold">{position} <span className="text-sm font-normal text-muted-foreground">/ {totalStudents}</span></p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Attendance</p>
            <p className="text-lg font-bold">{attendancePct}%</p>
            <p className="text-xs text-muted-foreground">{attendancePresent}/{attendanceTotal} days</p>
          </div>
        </div>

        <div className="rounded-md border border-border p-3 text-sm">
          <p className="font-semibold">{report.student?.lastName} {report.student?.firstName}</p>
          <p className="text-muted-foreground text-xs">
            {report.class?.name} · {report.term?.name} · {report.term?.session?.name}
          </p>
          <p className="text-muted-foreground text-xs">Admission No: {report.student?.admissionNo}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Subject Scores</p>
          {subjects.map((subj) => {
            const scaledTotal = subj.maxTotal > 0 ? Math.round((subj.total / subj.maxTotal) * 100) : 0
            return (
              <div key={subj.subjectId} className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate font-medium">{subj.subject}</span>
                  <span className="shrink-0 font-semibold">{scaledTotal}<span className="font-normal text-muted-foreground">/100</span></span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {subj.components.length > 0
                    ? subj.components.map((c) => `${c.column} ${c.score}/${c.maxScore}`).join(" · ")
                    : "No scores recorded"}
                </p>
                <p className="mt-1 text-xs font-medium">{getGrade(subj.total, subj.maxTotal)} — {getRemark(subj.total, subj.maxTotal)}</p>
              </div>
            )
          })}
        </div>

        <PerformanceChart subjects={subjects} />

        <div className="rounded-md border border-border p-3">
          <p className="font-semibold text-xs mb-1">Class Teacher&apos;s Comment</p>
          <p className="text-sm text-muted-foreground min-h-[24px]">{report.classTeacherComment || "No comment"}</p>
        </div>

        <div className="rounded-md border border-border p-3">
          <p className="font-semibold text-xs mb-1">Head Teacher&apos;s Comment</p>
          <p className="text-sm text-muted-foreground min-h-[24px]">{report.adminComment || "No comment"}</p>
        </div>
      </div>

      {/* Print / desktop sheet */}
      <PrintableReportSheet
        ref={printRef}
        className="report-card print-sheet max-md:hidden"
        {...printableProps}
      />

      {/* Off-screen A4 sheet used to render the PDF on every screen size */}
      <div
        aria-hidden
        className="no-print pointer-events-none fixed left-[-10000px] top-0 z-[-1] bg-white"
        style={{ width: PDF_SHEET_WIDTH }}
      >
        <PrintableReportSheet
          ref={pdfRef}
          className="report-card print-sheet pdf-sheet bg-white text-black"
          pdfMode
          chartAnimation={false}
          {...printableProps}
        />
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; margin: 0; padding: 0; }
          @page { size: A4; margin: 15mm; }
        }
        .print-sheet {
          font-family: 'Times New Roman', Times, serif;
        }
      `}</style>
    </>
  )
}
