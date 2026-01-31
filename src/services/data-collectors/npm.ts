import { API_CONFIG, API_URLS } from "@/lib/constants";

export interface NpmDownloadStats {
  downloads: number;
  start: string;
  end: string;
  package: string;
}

export interface NpmCollectorResult {
  success: boolean;
  data?: NpmDownloadStats;
  error?: string;
}

/**
 * Fetch npm download stats for a package
 * @param packageName - The npm package name (e.g., "@anthropic-ai/claude-code")
 * @param period - "last-week" for 7-day totals (default), "last-month" for 30 days
 */
export async function fetchNpmDownloads(
  packageName: string,
  period: "last-week" | "last-month" = "last-week"
): Promise<NpmCollectorResult> {
  // npm API uses URL-encoded package names for scoped packages
  const encodedPackage = encodeURIComponent(packageName);

  try {
    const response = await fetch(
      `${API_URLS.NPM}/downloads/point/${period}/${encodedPackage}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": API_CONFIG.USER_AGENT,
        },
        next: { revalidate: API_CONFIG.DEFAULT_CACHE_TTL },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `Package ${packageName} not found on npm`,
        };
      }
      return {
        success: false,
        error: `npm API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: {
        downloads: data.downloads,
        start: data.start,
        end: data.end,
        package: data.package,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch npm downloads: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Fetch npm download stats for a specific date range
 * @param packageName - The npm package name
 * @param startDate - Start date in YYYY-MM-DD format
 * @param endDate - End date in YYYY-MM-DD format
 */
export async function fetchNpmDownloadsRange(
  packageName: string,
  startDate: string,
  endDate: string
): Promise<NpmCollectorResult> {
  const encodedPackage = encodeURIComponent(packageName);

  try {
    const response = await fetch(
      `${API_URLS.NPM}/downloads/point/${startDate}:${endDate}/${encodedPackage}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": API_CONFIG.USER_AGENT,
        },
        next: { revalidate: API_CONFIG.DEFAULT_CACHE_TTL },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `Package ${packageName} not found on npm`,
        };
      }
      return {
        success: false,
        error: `npm API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: {
        downloads: data.downloads,
        start: data.start,
        end: data.end,
        package: data.package,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch npm downloads: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}
