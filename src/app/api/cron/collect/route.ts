import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TOOL_DEFINITIONS } from "@/lib/tool-definitions";
import { collectAllMetrics } from "@/services/data-collectors";
import { logger } from "@/lib/logger";
import { isProduction } from "@/lib/env";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // Allow up to 60 seconds for collection

/**
 * POST /api/cron/collect
 * Daily metrics collection endpoint - called by Vercel Cron Jobs
 * Requires CRON_SECRET for authentication
 */
export async function POST(request: NextRequest) {
  // Verify authorization
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // 本番環境ではCRON_SECRETが必須
  if (isProduction() && !cronSecret) {
    logger.error("CRON_SECRET is not configured in production environment");
    return NextResponse.json(
      { error: "Server configuration error: CRON_SECRET is not set" },
      { status: 500 }
    );
  }

  // CRON_SECRETが設定されている場合は認証を検証
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    logger.warn("Unauthorized cron access attempt", {
      hasAuthHeader: Boolean(authHeader),
    });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    logger.info("Starting daily metrics collection...");

    // Ensure all tools exist in database
    await ensureToolsExist();

    // Collect metrics from all sources
    const metrics = await collectAllMetrics();

    // Get today's date (UTC, truncated to date only)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Upsert metrics into database
    const results = await Promise.all(
      metrics.map(async (metric) => {
        try {
          const upserted = await prisma.dailyMetric.upsert({
            where: {
              toolId_date: {
                toolId: metric.toolId,
                date: today,
              },
            },
            update: {
              githubStars: metric.githubStars ?? null,
              githubForks: metric.githubForks ?? null,
              vscodeInstalls: metric.vscodeInstalls ?? null,
              npmDownloads: metric.npmDownloads ?? null,
              pypiDownloads: metric.pypiDownloads ?? null,
            },
            create: {
              toolId: metric.toolId,
              date: today,
              githubStars: metric.githubStars ?? null,
              githubForks: metric.githubForks ?? null,
              vscodeInstalls: metric.vscodeInstalls ?? null,
              npmDownloads: metric.npmDownloads ?? null,
              pypiDownloads: metric.pypiDownloads ?? null,
            },
          });

          return {
            toolId: metric.toolId,
            success: true,
            errors: metric.errors,
            saved: upserted,
          };
        } catch (dbError) {
          return {
            toolId: metric.toolId,
            success: false,
            errors: [
              ...metric.errors,
              `DB Error: ${dbError instanceof Error ? dbError.message : String(dbError)}`,
            ],
          };
        }
      })
    );

    const successCount = results.filter((r) => r.success).length;
    const errorCount = results.filter((r) => !r.success).length;

    logger.info("Collection complete", { successCount, errorCount });

    return NextResponse.json({
      success: true,
      date: today.toISOString(),
      collected: successCount,
      errors: errorCount,
      details: results,
    });
  } catch (error) {
    logger.error("Collection failed", {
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

/**
 * GET /api/cron/collect
 * For Vercel Cron Jobs (they use GET requests)
 */
export async function GET(request: NextRequest) {
  return POST(request);
}

/**
 * Ensure all tools from definitions exist in the database
 */
async function ensureToolsExist() {
  for (const tool of TOOL_DEFINITIONS) {
    await prisma.tool.upsert({
      where: { id: tool.id },
      update: {
        name: tool.name,
        category: tool.category,
        description: tool.description,
        website: tool.website,
      },
      create: {
        id: tool.id,
        name: tool.name,
        category: tool.category,
        description: tool.description,
        website: tool.website,
      },
    });
  }
}
