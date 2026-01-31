export type ToolCategory = "editor-integrated" | "cli";

export interface ToolDataSources {
  github?: {
    owner: string;
    repo: string;
  };
  npm?: {
    packageName: string;
  };
  vscodeMarketplace?: {
    publisher: string;
    extensionName: string;
  };
  pypi?: {
    packageName: string;
  };
}

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  website: string;
  dataSources: ToolDataSources;
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  // Editor Integrated
  {
    id: "cursor",
    name: "Cursor",
    category: "editor-integrated",
    description: "AI-first code editor built on VS Code",
    website: "https://cursor.sh",
    dataSources: {
      github: {
        owner: "getcursor",
        repo: "cursor",
      },
    },
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "editor-integrated",
    description: "AI pair programmer by GitHub",
    website: "https://github.com/features/copilot",
    dataSources: {
      vscodeMarketplace: {
        publisher: "GitHub",
        extensionName: "copilot",
      },
    },
  },
  {
    id: "codeium",
    name: "Codeium",
    category: "editor-integrated",
    description: "Free AI-powered code completion",
    website: "https://codeium.com",
    dataSources: {
      github: {
        owner: "Exafunction",
        repo: "codeium.vim",
      },
      vscodeMarketplace: {
        publisher: "Codeium",
        extensionName: "codeium",
      },
    },
  },
  {
    id: "continue",
    name: "Continue",
    category: "editor-integrated",
    description: "Open-source AI code assistant",
    website: "https://continue.dev",
    dataSources: {
      github: {
        owner: "continuedev",
        repo: "continue",
      },
      npm: {
        packageName: "@continuedev/core",
      },
      vscodeMarketplace: {
        publisher: "Continue",
        extensionName: "continue",
      },
    },
  },
  // CLI
  {
    id: "claude-code",
    name: "Claude Code",
    category: "cli",
    description: "Anthropic's official CLI for Claude",
    website: "https://claude.ai/code",
    dataSources: {
      npm: {
        packageName: "@anthropic-ai/claude-code",
      },
    },
  },
  {
    id: "codex-cli",
    name: "Codex CLI",
    category: "cli",
    description: "OpenAI's coding assistant CLI",
    website: "https://github.com/openai/codex",
    dataSources: {
      github: {
        owner: "openai",
        repo: "codex",
      },
      npm: {
        packageName: "@openai/codex",
      },
    },
  },
  {
    id: "aider",
    name: "Aider",
    category: "cli",
    description: "AI pair programming in your terminal",
    website: "https://aider.chat",
    dataSources: {
      github: {
        owner: "Aider-AI",
        repo: "aider",
      },
      pypi: {
        packageName: "aider-chat",
      },
    },
  },
];

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_DEFINITIONS.find((tool) => tool.id === id);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOL_DEFINITIONS.filter((tool) => tool.category === category);
}

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  "editor-integrated": "Editor Integrated",
  cli: "CLI",
};
