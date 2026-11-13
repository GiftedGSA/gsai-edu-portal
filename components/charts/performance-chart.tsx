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

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useIsMobile } from "@/lib/use-is-mobile"

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

type SubjectData = {
  subjectId: number
  subject: string
  total: number
  components: { column: string; score: number; maxScore: number }[]
}

type PerformanceChartProps = {
  subjects: SubjectData[]
}

export function PerformanceChart({ subjects }: PerformanceChartProps) {
  const isMobile = useIsMobile()
  const data = subjects.map((s) => {
    const subjTotal = s.components.reduce((sum, c) => sum + c.score, 0)
    return {
      name: s.subject,
      score: subjTotal,
    }
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Chart</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={isMobile ? 220 : 300}>
            <BarChart data={data} margin={isMobile ? { bottom: 30 } : undefined}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: isMobile ? 10 : 12 }}
                stroke="var(--muted-foreground)"
                interval={0}
                angle={isMobile ? -35 : 0}
                textAnchor={isMobile ? "end" : "middle"}
                height={isMobile ? 50 : 30}
                tickFormatter={(v: string) => (v.length > 8 ? v.slice(0, 8) + "…" : v)}
              />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" width={isMobile ? 30 : undefined} />
              <Tooltip />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
