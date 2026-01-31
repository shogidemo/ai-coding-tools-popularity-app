import { logger } from "@/lib/logger";
import { API_CONFIG, API_URLS } from "@/lib/constants";

export interface GitHubRepoStats {
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
}

export interface GitHubCollectorResult {
  success: boolean;
  data?: GitHubRepoStats;
  error?: string;
}

export async function fetchGitHubRepoStats(
  owner: string,
  repo: string
): Promise<GitHubCollectorResult> {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    logger.warn(
      "GITHUB_TOKEN not set. API calls may be rate limited (60 req/hour)."
    );
  }

  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": API_CONFIG.USER_AGENT,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URLS.GITHUB}/repos/${owner}/${repo}`, {
      headers,
      next: { revalidate: API_CONFIG.DEFAULT_CACHE_TTL },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `Repository ${owner}/${repo} not found`,
        };
      }
      if (response.status === 403) {
        const rateLimitReset = response.headers.get("X-RateLimit-Reset");
        return {
          success: false,
          error: `Rate limited. Reset at: ${rateLimitReset ? new Date(parseInt(rateLimitReset) * 1000).toISOString() : "unknown"}`,
        };
      }
      return {
        success: false,
        error: `GitHub API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: {
        stars: data.stargazers_count,
        forks: data.forks_count,
        openIssues: data.open_issues_count,
        watchers: data.subscribers_count,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch GitHub stats: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export async function checkGitHubRateLimit(): Promise<{
  remaining: number;
  reset: Date;
}> {
  const token = process.env.GITHUB_TOKEN;

  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": API_CONFIG.USER_AGENT,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URLS.GITHUB}/rate_limit`, { headers });
  const data = await response.json();

  return {
    remaining: data.resources.core.remaining,
    reset: new Date(data.resources.core.reset * 1000),
  };
}
