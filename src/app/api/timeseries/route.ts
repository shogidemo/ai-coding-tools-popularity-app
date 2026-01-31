import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/timeseries
 * Returns time series metrics for specified tools
 *
 * Query parameters:
 * - toolIds: comma-separated list of tool IDs (optional, defaults to all)
 * - from: start date in YYYY-MM-DD format (optional, defaults to 30 days ago)
 * - to: end date in YYYY-MM-DD format (optional, defaults to today)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse tool IDs
    const toolIdsParam = searchParams.get("toolIds");
    const toolIds = toolIdsParam ? toolIdsParam.split(",") : undefined;

    // Parse date range
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const toDate = toParam ? new Date(toParam) : new Date();
    toDate.setUTCHours(23, 59, 59, 999);

    const fromDate = fromParam
      ? new Date(fromParam)
      : new Date(toDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    fromDate.setUTCHours(0, 0, 0, 0);

    // Fetch metrics
    const metrics = await prisma.dailyMetric.findMany({
      where: {
        ...(toolIds && { toolId: { in: toolIds } }),
        date: {
          gte: fromDate,
          lte: toDate,
        },
      },
      include: {
        tool: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
      },
      orderBy: [{ toolId: "asc" }, { date: "asc" }],
    });

    // Group by tool
    const grouped: Record<
      string,
      {
        tool: {
          id: string;
          name: string;
          category: string;
        };
        data: Array<{
          date: string;
          githubStars: number | null;
          githubForks: number | null;
          vscodeInstalls: number | null;
          npmDownloads: number | null;
          pypiDownloads: number | null;
        }>;
      }
    > = {};

    for (const metric of metrics) {
      if (!grouped[metric.toolId]) {
        grouped[metric.toolId] = {
          tool: metric.tool,
          data: [],
        };
      }

      grouped[metric.toolId].data.push({
        date: metric.date.toISOString().split("T")[0],
        githubStars: metric.githubStars,
        githubForks: metric.githubForks,
        vscodeInstalls: metric.vscodeInstalls,
        npmDownloads: metric.npmDownloads,
        pypiDownloads: metric.pypiDownloads,
      });
    }

    return NextResponse.json({
      success: true,
      from: fromDate.toISOString().split("T")[0],
      to: toDate.toISOString().split("T")[0],
      data: grouped,
    });
  } catch (error) {
    console.error("Failed to fetch timeseries:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
