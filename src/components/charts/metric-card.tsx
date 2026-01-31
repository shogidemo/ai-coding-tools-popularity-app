"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MetricCardProps {
  tool: {
    id: string;
    name: string;
    category: string;
    categoryLabel: string;
    description: string | null;
    website: string | null;
    latestMetrics: {
      date: string;
      githubStars: number | null;
      githubForks: number | null;
      vscodeInstalls: number | null;
      npmDownloads: number | null;
      pypiDownloads: number | null;
    } | null;
  };
}

function formatNumber(num: number | null): string {
  if (num === null) return "-";
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString();
}

export function MetricCard({ tool }: MetricCardProps) {
  const { latestMetrics } = tool;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">
              {tool.website ? (
                <a
                  href={tool.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 hover:underline"
                >
                  {tool.name}
                </a>
              ) : (
                tool.name
              )}
            </CardTitle>
            <p className="text-sm text-gray-500 mt-1">{tool.description}</p>
          </div>
          <Badge variant="secondary">{tool.categoryLabel}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {latestMetrics ? (
          <div className="grid grid-cols-2 gap-4 mt-2">
            {latestMetrics.githubStars !== null && (
              <MetricItem
                label="GitHub Stars"
                value={formatNumber(latestMetrics.githubStars)}
                icon="★"
              />
            )}
            {latestMetrics.githubForks !== null && (
              <MetricItem
                label="GitHub Forks"
                value={formatNumber(latestMetrics.githubForks)}
                icon="⑂"
              />
            )}
            {latestMetrics.vscodeInstalls !== null && (
              <MetricItem
                label="VS Code Installs"
                value={formatNumber(latestMetrics.vscodeInstalls)}
                icon="⬇"
              />
            )}
            {latestMetrics.npmDownloads !== null && (
              <MetricItem
                label="npm Downloads (7d)"
                value={formatNumber(latestMetrics.npmDownloads)}
                icon="📦"
              />
            )}
            {latestMetrics.pypiDownloads !== null && (
              <MetricItem
                label="PyPI Downloads (7d)"
                value={formatNumber(latestMetrics.pypiDownloads)}
                icon="🐍"
              />
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-400 mt-2">No metrics available yet</p>
        )}
        {latestMetrics?.date && (
          <p className="text-xs text-gray-400 mt-4">
            Last updated: {new Date(latestMetrics.date).toLocaleDateString()}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function MetricItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xl font-bold">
        <span className="mr-1">{icon}</span>
        {value}
      </span>
    </div>
  );
}
