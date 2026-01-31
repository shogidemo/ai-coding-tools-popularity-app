"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ToolMetric {
  id: string;
  name: string;
  category: string;
  latestMetrics: {
    githubStars: number | null;
    vscodeInstalls: number | null;
    npmDownloads: number | null;
    pypiDownloads: number | null;
  } | null;
}

interface ComparisonChartProps {
  tools: ToolMetric[];
  metricType: "githubStars" | "vscodeInstalls" | "npmDownloads" | "pypiDownloads";
  title: string;
}

const METRIC_COLORS = {
  githubStars: "#f59e0b",
  vscodeInstalls: "#3b82f6",
  npmDownloads: "#ef4444",
  pypiDownloads: "#10b981",
};

const METRIC_LABELS = {
  githubStars: "GitHub Stars",
  vscodeInstalls: "VS Code Installs",
  npmDownloads: "npm Downloads (7d)",
  pypiDownloads: "PyPI Downloads (7d)",
};

function formatYAxis(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toString();
}

export function ComparisonChart({
  tools,
  metricType,
  title,
}: ComparisonChartProps) {
  // Filter tools that have the specified metric
  const filteredTools = tools.filter(
    (tool) => tool.latestMetrics?.[metricType] !== null
  );

  if (filteredTools.length === 0) {
    return null;
  }

  // Prepare data for the chart
  const data = filteredTools
    .map((tool) => ({
      name: tool.name,
      value: tool.latestMetrics?.[metricType] || 0,
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={formatYAxis} />
              <YAxis
                dataKey="name"
                type="category"
                width={75}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value) => [
                  typeof value === "number" ? value.toLocaleString() : String(value),
                  METRIC_LABELS[metricType],
                ]}
              />
              <Legend />
              <Bar
                dataKey="value"
                name={METRIC_LABELS[metricType]}
                fill={METRIC_COLORS[metricType]}
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
