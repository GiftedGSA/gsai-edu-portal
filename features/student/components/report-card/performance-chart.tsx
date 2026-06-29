"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import type { SubjectGroup } from "./types"

const PIE_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
]

type Props = {
  subjects: SubjectGroup[]
}

export function PerformanceChart({ subjects }: Props) {
  const data = subjects.map((s) => ({
    subject: s.subject.length > 10 ? s.subject.slice(0, 10) + "…" : s.subject,
    score: s.total,
    max: s.maxTotal,
    pct: s.maxTotal > 0 ? Math.round((s.total / s.maxTotal) * 100) : 0,
  }))

  if (data.length === 0) {
    return (
      <div className="border border-border rounded-md p-8 text-center text-sm text-muted-foreground">
        No subject data available for chart
      </div>
    )
  }

  return (
    <div className="w-full">
      <p className="font-semibold text-xs mb-2">SUBJECT PERFORMANCE CHART</p>
      <div className="border border-border rounded-sm p-3">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="subject"
              tick={{ fontSize: 10 }}
              axisLine={{ stroke: "hsl(var(--border))" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 10 }}
              axisLine={{ stroke: "hsl(var(--border))" }}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                fontSize: 12,
                borderRadius: 6,
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--background))",
              }}
              formatter={(_value, _name, entry) => {
                const payload = entry?.payload as { pct: number; score: number; max: number } | undefined
                if (!payload) return ["", ""]
                return [`${payload.score}/${payload.max} (${payload.pct}%)`, "Score"]
              }}
            />
            <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
