import { forwardRef } from "react"
import { getGrade, getRemark } from "@/lib/grades"
import { SchoolHeader } from "./school-header"
import { GradingSystem } from "./grading-system"
import { PerformanceChart } from "./performance-chart"
import type { ReportCardProps } from "./types"

type PrintableReportSheetProps = ReportCardProps & {
  className?: string
  chartAnimation?: boolean
  pdfMode?: boolean
}

export const PrintableReportSheet = forwardRef<
  HTMLDivElement,
  PrintableReportSheetProps
>(function PrintableReportSheet(
  {
    report,
    subjects,
    totalScore,
    totalMax,
    position,
    totalStudents,
    classTeacherName,
    attendancePresent,
    attendanceTotal,
    className,
    chartAnimation,
    pdfMode = false,
  },
  ref
) {
  const average = subjects.length > 0 ? totalScore / subjects.length : 0
  const averagePct =
    totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0
  const overallGrade = getGrade(totalScore, totalMax)
  const attendancePct =
    attendanceTotal > 0
      ? Math.round((attendancePresent / attendanceTotal) * 100)
      : 0

  return (
    <div ref={ref} className={className}>
      <div data-pdf-section>
        <SchoolHeader
          term={report.term?.name ?? ""}
          session={report.term?.session?.name ?? ""}
        />
      </div>

      {/* Student Information */}
      <div
        data-pdf-section
        className={pdfMode ? "mb-4" : "overflow-x-auto mb-4"}
      >
        <table
          className={
            pdfMode
              ? "w-full table-fixed break-words border border-black"
              : "w-full min-w-[480px] border border-black"
          }
        >
          <tbody>
            <tr>
              <td className="border border-black px-3 py-1.5 w-1/4 font-semibold text-xs text-black">
                Name:
              </td>
              <td className="border border-black px-3 py-1.5 w-1/4 text-xs text-black">
                {report.student?.lastName} {report.student?.firstName}
              </td>
              <td className="border border-black px-3 py-1.5 w-1/4 font-semibold text-xs text-black">
                Class:
              </td>
              <td className="border border-black px-3 py-1.5 w-1/4 text-xs text-black">
                {report.class?.name}
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-1.5 font-semibold text-xs text-black">
                Admission No:
              </td>
              <td className="border border-black px-3 py-1.5 text-xs text-black">
                {report.student?.admissionNo}
              </td>
              <td className="border border-black px-3 py-1.5 font-semibold text-xs text-black">
                Term:
              </td>
              <td className="border border-black px-3 py-1.5 text-xs text-black">
                {report.term?.name}
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-1.5 font-semibold text-xs text-black">
                Session:
              </td>
              <td className="border border-black px-3 py-1.5 text-xs text-black">
                {report.term?.session?.name}
              </td>
              <td className="border border-black px-3 py-1.5 font-semibold text-xs text-black">
                Next Term Begins:
              </td>
              <td className="border border-black px-3 py-1.5 text-xs text-black">
                {report.term?.nextTermBegins ?? "—"}
              </td>
            </tr>
            <tr>
              <td className="border border-black px-3 py-1.5 font-semibold text-xs text-black">
                Class Teacher:
              </td>
              <td
                className="border border-black px-3 py-1.5 text-xs text-black"
                colSpan={3}
              >
                {classTeacherName || "—"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Subject Scores Table */}
      <div
        data-pdf-section
        className={pdfMode ? "mb-4" : "overflow-x-auto mb-4"}
      >
        <table
          className={
            pdfMode
              ? "w-full table-fixed break-words border border-black"
              : "w-full min-w-[560px] border border-black"
          }
        >
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black px-2 py-1.5 text-left text-[10px] font-semibold text-black">
                Subject
              </th>
              {subjects[0]?.components.map((c, i) => (
                <th
                  key={i}
                  className="border border-black px-2 py-1.5 text-center text-[10px] font-semibold text-black"
                >
                  {c.column}
                  <br />
                  <span className="text-[9px] font-normal">({c.maxScore})</span>
                </th>
              ))}
              <th className="border border-black px-2 py-1.5 text-center text-[10px] font-semibold text-black">
                Total
                <br />
                <span className="text-[9px] font-normal">(100)</span>
              </th>
              <th className="border border-black px-2 py-1.5 text-center text-[10px] font-semibold text-black">
                Grade
              </th>
              <th className="border border-black px-2 py-1.5 text-center text-[10px] font-semibold text-black">
                Remark
              </th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((subj) => {
              const scaledTotal =
                subj.maxTotal > 0
                  ? Math.round((subj.total / subj.maxTotal) * 100)
                  : 0
              return (
                <tr key={subj.subjectId} className="border-t border-black">
                  <td className="border border-black px-2 py-1 text-[10px] font-medium text-black">
                    {subj.subject}
                  </td>
                  {subj.components.map((c, i) => (
                    <td
                      key={i}
                      className="border border-black px-2 py-1 text-center text-[10px] text-black"
                    >
                      {c.score}
                    </td>
                  ))}
                  <td className="border border-black px-2 py-1 text-center text-[10px] font-medium text-black">
                    {scaledTotal}
                  </td>
                  <td className="border border-black px-2 py-1 text-center text-[10px] font-medium text-black">
                    {getGrade(subj.total, subj.maxTotal)}
                  </td>
                  <td className="border border-black px-2 py-1 text-center text-[10px] text-black">
                    {getRemark(subj.total, subj.maxTotal)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Key / Grading */}
      <div data-pdf-section className="mb-4">
        <GradingSystem />
      </div>

      {/* Performance Chart */}
      <div data-pdf-section className="mb-4">
        <PerformanceChart subjects={subjects} animated={chartAnimation} />
      </div>

      {/* Performance Summary */}
      <div data-pdf-section className="grid grid-cols-3 gap-4 mb-4">
        <div className="border border-black rounded-sm p-3">
          <p className="text-[10px] text-gray-500">Total Score</p>
          <p className="text-lg font-bold text-black">
            {totalScore}/{totalMax}
          </p>
          <p className="text-[10px] text-gray-500">
            Percentage: {averagePct}%
          </p>
        </div>
        <div className="border border-black rounded-sm p-3">
          <p className="text-[10px] text-gray-500">Average</p>
          <p className="text-lg font-bold text-black">{average.toFixed(1)}</p>
          <p className="text-[10px] text-gray-500">
            Overall Grade: {overallGrade}
          </p>
        </div>
        <div className="border border-black rounded-sm p-3">
          <p className="text-[10px] text-gray-500">Position</p>
          <p className="text-lg font-bold text-black">
            {position}
            <span className="text-sm text-gray-500"> / {totalStudents}</span>
          </p>
          <p className="text-[10px] text-gray-500">
            Attendance: {attendancePresent}/{attendanceTotal} ({attendancePct}%)
          </p>
        </div>
      </div>

      {/* Comments Section */}
      <div data-pdf-section className="space-y-4">
        <div className="border border-black rounded-sm p-3">
          <p className="font-semibold text-xs mb-1 text-black">
            Class Teacher&apos;s Comment
          </p>
          <div className="border border-black rounded-sm p-2 min-h-[48px] text-xs text-gray-500">
            {report.classTeacherComment || (
              <span className="italic">No comment</span>
            )}
          </div>
        </div>

        <div className="border border-black rounded-sm p-3">
          <p className="font-semibold text-xs mb-1 text-black">
            Head Teacher&apos;s Comment
          </p>
          <div className="border border-black rounded-sm p-2 min-h-[48px] text-xs text-gray-500">
            {report.adminComment || (
              <span className="italic">No comment</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
