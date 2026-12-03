const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297
const PAGE_MARGIN_MM = 15
const CONTENT_WIDTH_MM = A4_WIDTH_MM - PAGE_MARGIN_MM * 2
const CONTENT_HEIGHT_MM = A4_HEIGHT_MM - PAGE_MARGIN_MM * 2

export const PDF_SHEET_WIDTH = 680

type PageSlice = {
  start: number
  end: number
}

type ReportFileNameSource = {
  student?: {
    firstName?: string | null
    lastName?: string | null
    admissionNo?: string | null
  } | null
  term?: {
    name?: string | null
  } | null
}

function safeFileName(value: string) {
  return value
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
}

export function getReportCardFileName(report: ReportFileNameSource) {
  const studentName =
    [report.student?.lastName, report.student?.firstName]
      .filter(Boolean)
      .join("-") || "student"
  const termName = report.term?.name ?? "term"
  const fileName = safeFileName(`report-card-${studentName}-${termName}`)

  return `${fileName || "report-card"}.pdf`
}

export function getReportCardZipEntryName(report: ReportFileNameSource) {
  const admissionNo = safeFileName(report.student?.admissionNo ?? "student")

  return `${admissionNo}-${getReportCardFileName(report)}`
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")

  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

async function waitForImages(node: HTMLElement) {
  const images = Array.from(node.querySelectorAll("img"))

  await Promise.all(
    images.map((image) => {
      if (image.complete) return Promise.resolve()

      return new Promise<void>((resolve) => {
        const done = () => resolve()
        image.addEventListener("load", done, { once: true })
        image.addEventListener("error", done, { once: true })
        window.setTimeout(done, 3000)
      })
    })
  )
}

export async function renderReportCardPdf(node: HTMLElement) {
  await document.fonts.ready
  await waitForImages(node)

  const root = document.documentElement
  const hadDarkTheme = root.classList.contains("dark")

  if (hadDarkTheme) root.classList.remove("dark")
  await nextFrame()

  try {
    const [{ toCanvas }, { jsPDF }] = await Promise.all([
      import("html-to-image"),
      import("jspdf"),
    ])

    const canvas = await toCanvas(node, {
      backgroundColor: "#ffffff",
      cacheBust: true,
      pixelRatio: 2,
    })

    if (!canvas.width || !canvas.height) {
      throw new Error("Could not render the report card")
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    })

    const sheetWidth = node.offsetWidth || PDF_SHEET_WIDTH
    const pageHeightPx = (CONTENT_HEIGHT_MM / CONTENT_WIDTH_MM) * sheetWidth

    const nodeTop = node.getBoundingClientRect().top
    const sections = Array.from(
      node.querySelectorAll<HTMLElement>("[data-pdf-section]")
    )
      .map((section) => {
        const rect = section.getBoundingClientRect()

        return {
          top: Math.max(0, rect.top - nodeTop),
          bottom: Math.max(0, rect.bottom - nodeTop),
        }
      })
      .sort((a, b) => a.top - b.top)

    const sheetHeight = Math.max(
      node.scrollHeight,
      node.offsetHeight,
      ...sections.map((section) => section.bottom)
    )

    const breakPoints = [0]
    let pageStart = 0

    for (const section of sections) {
      if (section.bottom - pageStart <= pageHeightPx) continue

      if (section.top > pageStart) {
        breakPoints.push(section.top)
        pageStart = section.top
      }
    }

    breakPoints.push(sheetHeight)

    const pages: PageSlice[] = []

    for (let index = 0; index < breakPoints.length - 1; index++) {
      const start = breakPoints[index]
      const end = breakPoints[index + 1]
      let cursor = start

      while (cursor < end) {
        const sliceEnd = Math.min(cursor + pageHeightPx, end)

        if (sliceEnd - cursor > 1) {
          pages.push({ start: cursor, end: sliceEnd })
        }

        cursor = sliceEnd
      }
    }

    const scale = canvas.width / sheetWidth
    const pageCanvas = document.createElement("canvas")
    const context = pageCanvas.getContext("2d")

    if (!context) {
      throw new Error("Could not prepare the report card PDF")
    }

    pages.forEach((page, index) => {
      const sourceY = Math.max(0, Math.round(page.start * scale))
      const sourceHeight = Math.min(
        Math.round((page.end - page.start) * scale),
        canvas.height - sourceY
      )

      if (sourceHeight <= 0) return

      pageCanvas.width = canvas.width
      pageCanvas.height = sourceHeight
      context.fillStyle = "#ffffff"
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      context.drawImage(
        canvas,
        0,
        sourceY,
        canvas.width,
        sourceHeight,
        0,
        0,
        canvas.width,
        sourceHeight
      )

      if (index > 0) pdf.addPage()

      const imageHeightMm = Math.min(
        (sourceHeight / scale) * (CONTENT_WIDTH_MM / sheetWidth),
        CONTENT_HEIGHT_MM
      )

      pdf.addImage(
        pageCanvas.toDataURL("image/png"),
        "PNG",
        PAGE_MARGIN_MM,
        PAGE_MARGIN_MM,
        CONTENT_WIDTH_MM,
        imageHeightMm,
        undefined,
        "FAST"
      )
    })

    return pdf.output("arraybuffer")
  } finally {
    if (hadDarkTheme) root.classList.add("dark")
  }
}

export async function downloadReportCardPdf(
  node: HTMLElement,
  fileName: string
) {
  const bytes = await renderReportCardPdf(node)
  const blob = new Blob([bytes], { type: "application/pdf" })

  downloadBlob(blob, fileName)
}
