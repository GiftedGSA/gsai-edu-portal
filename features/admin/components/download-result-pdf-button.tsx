"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { PrintableReportSheet } from "@/features/student/components/report-card/printable-sheet"
import {
  downloadReportCardPdf,
  getReportCardFileName,
  PDF_SHEET_WIDTH,
} from "@/features/student/components/report-card/export-pdf"
import type { ReportCardProps } from "@/features/student/components/report-card/types"

type DownloadResultPdfButtonProps = {
  studentId: number
  termId: number
  onGetReportCard: (
    studentId: number,
    termId: number
  ) => Promise<ReportCardProps>
  label?: string
}

function waitForPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

export function DownloadResultPdfButton({
  studentId,
  termId,
  onGetReportCard,
  label = "Download PDF",
}: DownloadResultPdfButtonProps) {
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<ReportCardProps | null>(null)
  const pdfRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!reportData) return

    let cancelled = false

    async function exportPdf() {
      try {
        await waitForPaint()

        if (cancelled || !pdfRef.current) return

        await downloadReportCardPdf(
          pdfRef.current,
          getReportCardFileName(reportData!.report)
        )

        if (!cancelled) {
          toast.success("Result PDF downloaded")
        }
      } catch (error) {
        console.error("Failed to download result PDF", error)

        if (!cancelled) {
          toast.error("Could not download this result PDF")
        }
      } finally {
        if (!cancelled) {
          setReportData(null)
          setLoading(false)
        }
      }
    }

    exportPdf()

    return () => {
      cancelled = true
    }
  }, [reportData])

  async function handleDownload() {
    if (loading) return

    setLoading(true)

    try {
      const data = await onGetReportCard(studentId, termId)
      setReportData(data)
    } catch (error) {
      console.error("Failed to load result PDF data", error)
      toast.error("Could not load this result")
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="xs"
        onClick={handleDownload}
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="size-3 mr-1 animate-spin" />
        ) : (
          <Download className="size-3 mr-1" />
        )}
        {loading ? "Preparing..." : label}
      </Button>

      {reportData && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-hidden
              className="no-print pointer-events-none fixed left-[-10000px] top-0 z-[-1] bg-white"
              style={{ width: PDF_SHEET_WIDTH }}
            >
              <PrintableReportSheet
                ref={pdfRef}
                {...reportData}
                className="report-card print-sheet pdf-sheet bg-white text-black"
                pdfMode
                chartAnimation={false}
              />
            </div>,
            document.body
          )
        : null}
    </>
  )
}
