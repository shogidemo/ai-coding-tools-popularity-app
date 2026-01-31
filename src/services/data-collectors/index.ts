import {
  TOOL_DEFINITIONS,
  type ToolDefinition,
} from "@/lib/tool-definitions";
import { logger } from "@/lib/logger";
import { API_CONFIG } from "@/lib/constants";
import { fetchGitHubRepoStats } from "./github";
import { fetchNpmDownloads } from "./npm";
import { fetchVSCodeExtensionStats } from "./vscode-marketplace";
import { fetchPyPIDownloads } from "./pypi";

export interface CollectedMetrics {
  toolId: string;
  date: Date;
  githubStars?: number;
  githubForks?: number;
  vscodeInstalls?: number;
  npmDownloads?: number;
  pypiDownloads?: number;
  errors: string[];
}

/**
 * Collect all available metrics for a single tool
 */
export async function collectMetricsForTool(
  tool: ToolDefinition
): Promise<CollectedMetrics> {
  const result: CollectedMetrics = {
    toolId: tool.id,
    date: new Date(),
    errors: [],
  };

  const { dataSources } = tool;

  // Collect GitHub stats
  if (dataSources.github) {
    const { owner, repo } = dataSources.github;
    const githubResult = await fetchGitHubRepoStats(owner, repo);
    if (githubResult.success && githubResult.data) {
      result.githubStars = githubResult.data.stars;
      result.githubForks = githubResult.data.forks;
    } else if (githubResult.error) {
      result.errors.push(`GitHub: ${githubResult.error}`);
    }
  }

  // Collect npm downloads
  if (dataSources.npm) {
    const npmResult = await fetchNpmDownloads(dataSources.npm.packageName);
    if (npmResult.success && npmResult.data) {
      result.npmDownloads = npmResult.data.downloads;
    } else if (npmResult.error) {
      result.errors.push(`npm: ${npmResult.error}`);
    }
  }

  // Collect VS Code Marketplace stats
  if (dataSources.vscodeMarketplace) {
    const { publisher, extensionName } = dataSources.vscodeMarketplace;
    const vscodeResult = await fetchVSCodeExtensionStats(
      publisher,
      extensionName
    );
    if (vscodeResult.success && vscodeResult.data) {
      result.vscodeInstalls = vscodeResult.data.installs;
    } else if (vscodeResult.error) {
      result.errors.push(`VS Code: ${vscodeResult.error}`);
    }
  }

  // Collect PyPI downloads
  if (dataSources.pypi) {
    const pypiResult = await fetchPyPIDownloads(dataSources.pypi.packageName);
    if (pypiResult.success && pypiResult.data) {
      result.pypiDownloads = pypiResult.data.downloads;
    } else if (pypiResult.error) {
      result.errors.push(`PyPI: ${pypiResult.error}`);
    }
  }

  return result;
}

/**
 * Collect metrics for all defined tools
 */
export async function collectAllMetrics(): Promise<CollectedMetrics[]> {
  const results: CollectedMetrics[] = [];

  // Process tools sequentially to avoid rate limiting
  for (const tool of TOOL_DEFINITIONS) {
    logger.info(`Collecting metrics for ${tool.name}...`, { toolId: tool.id });
    const metrics = await collectMetricsForTool(tool);
    results.push(metrics);

    if (metrics.errors.length > 0) {
      logger.warn(`Errors collecting metrics for ${tool.name}`, {
        toolId: tool.id,
        errors: metrics.errors,
      });
    }

    // Small delay between requests to be respectful of APIs
    await new Promise((resolve) => setTimeout(resolve, API_CONFIG.REQUEST_DELAY_MS));
  }

  return results;
}

export * from "./github";
export * from "./npm";
export * from "./vscode-marketplace";
export * from "./pypi";
