"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useIsMobile } from "@/lib/use-is-mobile"

type ClassData = { name: string; students: number }
type ResultData = { name: string; value: number }

type AdminChartsProps = {
  classData: ClassData[]
  resultData: ResultData[]
}

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]

export function AdminCharts({ classData, resultData }: AdminChartsProps) {
  const isMobile = useIsMobile()
  const chartHeight = isMobile ? 220 : 300
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Students Per Class</CardTitle>
        </CardHeader>
        <CardContent>
          {classData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
              No class data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={chartHeight}>
              <BarChart data={classData} margin={isMobile ? { bottom: 30 } : undefined}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12 }}
                  stroke="var(--muted-foreground)"
                  interval={0}
                  angle={isMobile ? -35 : 0}
                  textAnchor={isMobile ? "end" : "middle"}
                  height={isMobile ? 50 : 30}
                />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" width={isMobile ? 30 : undefined} />
                <Tooltip />
                <Bar dataKey="students" radius={[4, 4, 0, 0]}>
                  {classData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Result Approval Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          {resultData.every(d => d.value === 0) ? (
            <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
              No result data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={chartHeight}>
              <PieChart>
                <Pie
                  data={resultData}
                  cx="50%"
                  cy="50%"
                  innerRadius={isMobile ? 40 : 60}
                  outerRadius={isMobile ? 70 : 100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {resultData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
