import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

/** 日付形式（YYYY-MM-DD）のバリデーション */
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

/** クエリパラメータのスキーマ */
const querySchema = z.object({
  toolIds: z
    .string()
    .optional()
    .transform((val) => (val ? val.split(",").filter(Boolean) : undefined)),
  from: z
    .string()
    .regex(dateRegex, "Invalid date format. Use YYYY-MM-DD")
    .optional()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      "Invalid date value"
    ),
  to: z
    .string()
    .regex(dateRegex, "Invalid date format. Use YYYY-MM-DD")
    .optional()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      "Invalid date value"
    ),
});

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

    // パラメータのバリデーション
    const parseResult = querySchema.safeParse({
      toolIds: searchParams.get("toolIds") ?? undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
    });

    if (!parseResult.success) {
      const errors = parseResult.error.issues.map((e) => ({
        field: String(e.path.join(".")),
        message: e.message,
      }));
      logger.warn("Invalid timeseries query parameters", { errors });
      return NextResponse.json(
        {
          success: false,
          error: "Invalid query parameters",
          details: errors,
        },
        { status: 400 }
      );
    }

    const { toolIds, from: fromParam, to: toParam } = parseResult.data;

    const toDate = toParam ? new Date(toParam) : new Date();
    toDate.setUTCHours(23, 59, 59, 999);

    const fromDate = fromParam
      ? new Date(fromParam)
      : new Date(toDate.getTime() - 30 * 24 * 60 * 60 * 1000);
    fromDate.setUTCHours(0, 0, 0, 0);

    // 日付範囲の妥当性チェック
    if (fromDate > toDate) {
      return NextResponse.json(
        {
          success: false,
          error: "'from' date must be before or equal to 'to' date",
        },
        { status: 400 }
      );
    }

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
    logger.error("Failed to fetch timeseries", {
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
