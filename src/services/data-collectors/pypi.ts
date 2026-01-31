import { API_CONFIG, API_URLS } from "@/lib/constants";

export interface PyPIDownloadStats {
  downloads: number;
  package: string;
}

export interface PyPICollectorResult {
  success: boolean;
  data?: PyPIDownloadStats;
  error?: string;
}

/**
 * Fetch PyPI download stats for a package
 * Note: pypistats.org has IP-based rate limiting
 * @param packageName - The PyPI package name (e.g., "aider-chat")
 */
export async function fetchPyPIDownloads(
  packageName: string
): Promise<PyPICollectorResult> {
  try {
    const response = await fetch(
      `${API_URLS.PYPI_STATS}/packages/${packageName}/recent?period=week`,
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
          error: `Package ${packageName} not found on PyPI`,
        };
      }
      if (response.status === 429) {
        return {
          success: false,
          error: "PyPI Stats rate limited. Please try again later.",
        };
      }
      return {
        success: false,
        error: `PyPI Stats API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: {
        downloads: data.data?.last_week || 0,
        package: packageName,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch PyPI downloads: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Fetch overall PyPI download stats (monthly breakdown)
 * @param packageName - The PyPI package name
 */
export async function fetchPyPIOverallStats(
  packageName: string
): Promise<PyPICollectorResult> {
  try {
    const response = await fetch(
      `${API_URLS.PYPI_STATS}/packages/${packageName}/overall`,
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
          error: `Package ${packageName} not found on PyPI`,
        };
      }
      return {
        success: false,
        error: `PyPI Stats API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    // Sum up downloads from all categories (with/without mirrors)
    const totalDownloads =
      data.data?.reduce(
        (sum: number, item: { downloads: number }) => sum + item.downloads,
        0
      ) || 0;

    return {
      success: true,
      data: {
        downloads: totalDownloads,
        package: packageName,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch PyPI downloads: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}
