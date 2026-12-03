"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PrintableReportSheet } from "@/features/student/components/report-card/printable-sheet"
import {
  downloadBlob,
  getReportCardZipEntryName,
  PDF_SHEET_WIDTH,
  renderReportCardPdf,
} from "@/features/student/components/report-card/export-pdf"
import type JSZip from "jszip"
import type { ReportCardProps } from "@/features/student/components/report-card/types"

type ApprovedResultOption = {
  classId: number
  class: { name: string }
  termId: number
  term: { name: string; session?: { name: string } | null }
}

type BulkResultPdfDownloadProps = {
  approvedResults: ApprovedResultOption[]
  onGetReportCards: (
    classId: number,
    termId: number
  ) => Promise<ReportCardProps[]>
}

function waitForPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

function safeFileName(value: string) {
  return (
    value
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "results"
  )
}

export function BulkResultPdfDownload({
  approvedResults,
  onGetReportCards,
}: BulkResultPdfDownloadProps) {
  const [selectedClassId, setSelectedClassId] = useState("")
  const [selectedTermId, setSelectedTermId] = useState("")
  const [loading, setLoading] = useState(false)
  const [queue, setQueue] = useState<ReportCardProps[] | null>(null)
  const [index, setIndex] = useState(0)
  const [failureCount, setFailureCount] = useState(0)

  const pdfRef = useRef<HTMLDivElement>(null)
  const zipRef = useRef<JSZip | null>(null)
  const zipNameRef = useRef("results.zip")
  const failuresRef = useRef<string[]>([])
  const processingRef = useRef(false)
  const finalizingRef = useRef(false)
  const mountedRef = useRef(true)

  const classes = useMemo(() => {
    const map = new Map<number, string>()

    for (const result of approvedResults) {
      map.set(result.classId, result.class.name)
    }

    return Array.from(map, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  }, [approvedResults])

  const terms = useMemo(() => {
    const map = new Map<number, { name: string; session: string | null }>()

    for (const result of approvedResults) {
      if (!map.has(result.termId)) {
        map.set(result.termId, {
          name: result.term.name,
          session: result.term.session?.name ?? null,
        })
      }
    }

    return Array.from(map, ([id, value]) => ({ id, ...value })).sort((a, b) =>
      `${a.session ?? ""} ${a.name}`.localeCompare(
        `${b.session ?? ""} ${b.name}`
      )
    )
  }, [approvedResults])

  const matchingCount = useMemo(() => {
    const classId = Number(selectedClassId)
    const termId = Number(selectedTermId)

    if (!classId || !termId) return 0

    return approvedResults.filter(
      (result) => result.classId === classId && result.termId === termId
    ).length
  }, [approvedResults, selectedClassId, selectedTermId])

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const zip = zipRef.current

    if (!queue || !zip) return

    if (index >= queue.length) {
      if (finalizingRef.current) return

      finalizingRef.current = true

      async function finalize() {
        const activeZip = zip

        if (!activeZip) return

        try {
          const blob = await activeZip.generateAsync({ type: "blob" })

          if (!mountedRef.current) return

          downloadBlob(blob, zipNameRef.current)

          if (failuresRef.current.length > 0) {
            toast.warning(
              `Results ZIP downloaded with ${failuresRef.current.length} skipped result${
                failuresRef.current.length === 1 ? "" : "s"
              }`
            )
          } else {
            toast.success("Results ZIP downloaded")
          }
        } catch (error) {
          console.error("Failed to create results ZIP", error)

          if (mountedRef.current) {
            toast.error("Could not create the results ZIP")
          }
        } finally {
          if (mountedRef.current) {
            setQueue(null)
            setIndex(0)
            setLoading(false)
            setFailureCount(0)
          }

          zipRef.current = null
          processingRef.current = false
          finalizingRef.current = false
        }
      }

      finalize()
      return
    }

    if (processingRef.current) return

    processingRef.current = true
    const reportData = queue[index]

    async function processCurrentReport() {
      const activeZip = zip

      if (!activeZip) return

      try {
        await waitForPaint()

        if (!mountedRef.current || !pdfRef.current) {
          throw new Error("Could not prepare the report card")
        }

        const bytes = await renderReportCardPdf(pdfRef.current)

        if (!mountedRef.current) return

        activeZip.file(getReportCardZipEntryName(reportData.report), bytes)
      } catch (error) {
        console.error("Failed to add result to ZIP", error)

        if (mountedRef.current) {
          failuresRef.current.push(getReportCardZipEntryName(reportData.report))
          setFailureCount(failuresRef.current.length)
        }
      } finally {
        if (mountedRef.current) {
          setIndex((current) => current + 1)
        }

        processingRef.current = false
      }
    }

    processCurrentReport()
  }, [queue, index])

  async function handleDownload() {
    const classId = Number(selectedClassId)
    const termId = Number(selectedTermId)

    if (!classId || !termId || loading) return

    if (matchingCount === 0) {
      toast.error("No approved results for this class and term")
      return
    }

    setLoading(true)
    setFailureCount(0)
    failuresRef.current = []
    processingRef.current = false
    finalizingRef.current = false

    try {
      const [{ default: JSZip }, reportCards] = await Promise.all([
        import("jszip"),
        onGetReportCards(classId, termId),
      ])

      if (!mountedRef.current) return

      if (reportCards.length === 0) {
        toast.error("No approved results for this class and term")
        setLoading(false)
        return
      }

      const className =
        classes.find((schoolClass) => schoolClass.id === classId)?.name ??
        "class"
      const term = terms.find((selectedTerm) => selectedTerm.id === termId)
      const termName = term
        ? [term.session, term.name].filter(Boolean).join("-")
        : "term"

      zipRef.current = new JSZip()
      zipNameRef.current = `${safeFileName(`results-${className}-${termName}`)}.zip`
      setQueue(reportCards)
      setIndex(0)
    } catch (error) {
      console.error("Failed to load results for ZIP", error)

      if (mountedRef.current) {
        toast.error("Could not load results for this class and term")
        setLoading(false)
        setQueue(null)
        zipRef.current = null
      }
    }
  }

  const currentReport = queue && index < queue.length ? queue[index] : null
  const progressLabel = !loading
    ? "Download ZIP"
    : !queue
      ? "Loading results..."
      : index >= queue.length
        ? "Finalizing ZIP..."
        : `Generating ${index + 1} of ${queue.length}...`

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 rounded-md border border-border p-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Class</span>
            <Select
              value={selectedClassId}
              onValueChange={(value) => setSelectedClassId(value ?? "")}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select class...">
                  {(value) =>
                    classes.find(
                      (schoolClass) => String(schoolClass.id) === value
                    )?.name ?? value
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {classes.map((schoolClass) => (
                  <SelectItem
                    key={schoolClass.id}
                    value={String(schoolClass.id)}
                  >
                    {schoolClass.name}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </label>

          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Term</span>
            <Select
              value={selectedTermId}
              onValueChange={(value) => setSelectedTermId(value ?? "")}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select term...">
                  {(value) => {
                    const term = terms.find(
                      (selectedTerm) => String(selectedTerm.id) === value
                    )

                    return term
                      ? [term.session, term.name].filter(Boolean).join(" - ")
                      : value
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {terms.map((term) => (
                  <SelectItem key={term.id} value={String(term.id)}>
                    {[term.session, term.name].filter(Boolean).join(" - ")}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={
              loading || !selectedClassId || !selectedTermId || matchingCount === 0
            }
          >
            {loading ? (
              <Loader2 className="size-3 mr-1 animate-spin" />
            ) : (
              <Download className="size-3 mr-1" />
            )}
            {progressLabel}
          </Button>
          <span className="text-xs text-muted-foreground">
            {selectedClassId && selectedTermId
              ? `${matchingCount} approved result${
                  matchingCount === 1 ? "" : "s"
                }`
              : "Select a class and term"}
            {failureCount > 0
              ? ` · ${failureCount} skipped so far`
              : ""}
          </span>
        </div>
      </div>

      {currentReport ? (
        <div
          aria-hidden
          className="no-print pointer-events-none fixed left-[-10000px] top-0 z-[-1] bg-white"
          style={{ width: PDF_SHEET_WIDTH }}
        >
          <PrintableReportSheet
            ref={pdfRef}
            {...currentReport}
            className="report-card print-sheet pdf-sheet bg-white text-black"
            pdfMode
            chartAnimation={false}
          />
        </div>
      ) : null}
    </>
  )
}
