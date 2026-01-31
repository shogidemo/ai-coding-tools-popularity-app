import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TOOL_DEFINITIONS, CATEGORY_LABELS } from "@/lib/tool-definitions";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export interface ToolMetrics {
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

/**
 * GET /api/metrics
 * Returns the latest metrics for all tools
 */
export async function GET() {
  try {
    // Get all tools with their latest metrics
    const tools = await prisma.tool.findMany({
      include: {
        metrics: {
          orderBy: { date: "desc" },
          take: 1,
        },
      },
      orderBy: { name: "asc" },
    });

    // Transform to response format
    const response: ToolMetrics[] = tools.map((tool) => {
      const latestMetric = tool.metrics[0];
      const toolDef = TOOL_DEFINITIONS.find((t) => t.id === tool.id);

      return {
        id: tool.id,
        name: tool.name,
        category: tool.category,
        categoryLabel:
          CATEGORY_LABELS[tool.category as keyof typeof CATEGORY_LABELS] ||
          tool.category,
        description: tool.description,
        website: tool.website,
        latestMetrics: latestMetric
          ? {
              date: latestMetric.date.toISOString(),
              githubStars: latestMetric.githubStars,
              githubForks: latestMetric.githubForks,
              vscodeInstalls: latestMetric.vscodeInstalls,
              npmDownloads: latestMetric.npmDownloads,
              pypiDownloads: latestMetric.pypiDownloads,
            }
          : null,
        dataSources: toolDef?.dataSources || {},
      };
    });

    // If no tools in DB yet, return tools from definitions
    if (response.length === 0) {
      const fallbackResponse: ToolMetrics[] = TOOL_DEFINITIONS.map((tool) => ({
        id: tool.id,
        name: tool.name,
        category: tool.category,
        categoryLabel:
          CATEGORY_LABELS[tool.category as keyof typeof CATEGORY_LABELS],
        description: tool.description,
        website: tool.website,
        latestMetrics: null,
      }));

      return NextResponse.json({
        success: true,
        data: fallbackResponse,
        message: "No metrics collected yet. Run /api/cron/collect to populate.",
      });
    }

    return NextResponse.json({
      success: true,
      data: response,
      lastUpdated: tools[0]?.metrics[0]?.date.toISOString() || null,
    });
  } catch (error) {
    logger.error("Failed to fetch metrics", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
