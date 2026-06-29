import { GRADE_TABLE } from "@/lib/grades"

export function GradingSystem() {
  return (
    <div>
      <p className="font-semibold text-xs mb-2">KEY / GRADING</p>
      <div className="border border-border rounded-sm overflow-hidden">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-2 py-1 text-left font-medium">Score Range</th>
              <th className="px-2 py-1 text-center font-medium">Grade</th>
              <th className="px-2 py-1 text-left font-medium">Remark</th>
            </tr>
          </thead>
          <tbody>
            {GRADE_TABLE.map((g) => (
              <tr key={g.grade} className="border-t border-border">
                <td className="px-2 py-0.5">{g.range}</td>
                <td className="px-2 py-0.5 text-center font-medium">{g.grade}</td>
                <td className="px-2 py-0.5">{g.remark}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
