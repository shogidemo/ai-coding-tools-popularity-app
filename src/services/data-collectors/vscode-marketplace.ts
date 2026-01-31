import { API_CONFIG, API_URLS } from "@/lib/constants";

export interface VSCodeExtensionStats {
  installs: number;
  averageRating: number;
  ratingCount: number;
}

export interface VSCodeCollectorResult {
  success: boolean;
  data?: VSCodeExtensionStats;
  error?: string;
}

/**
 * Fetch VS Code Marketplace extension stats
 * Note: This uses an unofficial API that may change
 * @param publisher - Extension publisher (e.g., "GitHub")
 * @param extensionName - Extension name (e.g., "copilot")
 */
export async function fetchVSCodeExtensionStats(
  publisher: string,
  extensionName: string
): Promise<VSCodeCollectorResult> {
  const extensionId = `${publisher}.${extensionName}`;

  try {
    const response = await fetch(`${API_URLS.VSCODE_MARKETPLACE}/extensionquery`, {
      method: "POST",
      headers: {
        Accept: "application/json;api-version=7.2-preview.1",
        "Content-Type": "application/json",
        "User-Agent": API_CONFIG.USER_AGENT,
      },
      body: JSON.stringify({
        filters: [
          {
            criteria: [
              {
                filterType: 7, // ExtensionName
                value: extensionId,
              },
            ],
          },
        ],
        flags: 914, // IncludeStatistics + IncludeVersions
      }),
      next: { revalidate: API_CONFIG.DEFAULT_CACHE_TTL },
    });

    if (!response.ok) {
      return {
        success: false,
        error: `VS Code Marketplace API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    const extension = data.results?.[0]?.extensions?.[0];
    if (!extension) {
      return {
        success: false,
        error: `Extension ${extensionId} not found`,
      };
    }

    const statistics = extension.statistics || [];
    const getStatValue = (name: string): number => {
      const stat = statistics.find(
        (s: { statisticName: string }) => s.statisticName === name
      );
      return stat?.value || 0;
    };

    return {
      success: true,
      data: {
        installs: getStatValue("install"),
        averageRating: getStatValue("averagerating"),
        ratingCount: getStatValue("ratingcount"),
      },
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch VS Code stats: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}
