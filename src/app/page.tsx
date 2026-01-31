"use client";

import { useEffect, useState } from "react";
import { MetricCard } from "@/components/charts/metric-card";
import { ComparisonChart } from "@/components/charts/comparison-chart";
import { CategoryFilter } from "@/components/filters/category-filter";
import type { ToolCategory } from "@/lib/tool-definitions";

interface ToolMetrics {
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
}

interface MetricsResponse {
  success: boolean;
  data: ToolMetrics[];
  lastUpdated?: string;
  message?: string;
}

export default function Dashboard() {
  const [tools, setTools] = useState<ToolMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    ToolCategory | "all"
  >("all");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const response = await fetch("/api/metrics");
        const data: MetricsResponse = await response.json();

        if (data.success) {
          setTools(data.data);
          setLastUpdated(data.lastUpdated || null);
        } else {
          setError("Failed to load metrics");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch metrics"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, []);

  const filteredTools =
    selectedCategory === "all"
      ? tools
      : tools.filter((tool) => tool.category === selectedCategory);

  if (loading) {
    return (
      <main className="min-h-screen p-8 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">
          AI Coding Tools Popularity Dashboard
        </h1>
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen p-8 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">
          AI Coding Tools Popularity Dashboard
        </h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Error: {error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            AI Coding Tools Popularity Dashboard
          </h1>
          {lastUpdated && (
            <p className="text-gray-500 mt-1">
              Last updated: {new Date(lastUpdated).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-8">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      {/* Comparison Charts */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">Comparison Charts</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ComparisonChart
            tools={filteredTools}
            metricType="githubStars"
            title="GitHub Stars"
          />
          <ComparisonChart
            tools={filteredTools}
            metricType="vscodeInstalls"
            title="VS Code Marketplace Installs"
          />
          <ComparisonChart
            tools={filteredTools}
            metricType="npmDownloads"
            title="npm Downloads (Last 7 Days)"
          />
          <ComparisonChart
            tools={filteredTools}
            metricType="pypiDownloads"
            title="PyPI Downloads (Last 7 Days)"
          />
        </div>
      </section>

      {/* Tool Cards */}
      <section>
        <h2 className="text-xl font-semibold mb-4">All Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.map((tool) => (
            <MetricCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-16 pt-8 border-t text-center text-gray-500 text-sm">
        <p>
          Data collected from GitHub, npm, VS Code Marketplace, and PyPI Stats.
        </p>
        <p className="mt-2">
          This is an open-source project.{" "}
          <a
            href="https://github.com/your-repo"
            className="text-blue-600 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            View on GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
