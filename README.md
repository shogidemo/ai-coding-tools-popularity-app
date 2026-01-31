# AI Coding Tools Popularity Dashboard

Track and compare popularity metrics of AI coding tools.

## Features

- **Real-time metrics**: GitHub Stars, npm downloads, VS Code Marketplace installs, PyPI downloads
- **Multiple tools**: Cursor, GitHub Copilot, Codeium, Continue, Claude Code, Codex CLI, Aider
- **Comparison charts**: Visual comparison of tools by different metrics
- **Category filtering**: Filter by Editor Integrated or CLI tools
- **Daily updates**: Automated data collection via Vercel Cron Jobs

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Vercel Postgres
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- PostgreSQL database (or Vercel Postgres)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ai-coding-tools-popularity.git
   cd ai-coding-tools-popularity
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your credentials.

4. Generate Prisma client:
   ```bash
   npm run db:generate
   ```

5. Run database migrations:
   ```bash
   npm run db:push
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GITHUB_TOKEN` | GitHub API token for higher rate limits | Recommended |
| `POSTGRES_PRISMA_URL` | Vercel Postgres connection URL (pooled) | Yes |
| `POSTGRES_URL_NON_POOLING` | Vercel Postgres direct connection URL | Yes |
| `CRON_SECRET` | Secret for authenticating cron job requests | Yes |

## API Endpoints

### `GET /api/metrics`
Returns the latest metrics for all tools.

### `GET /api/timeseries`
Returns time series data for specified tools.

Query parameters:
- `toolIds`: Comma-separated list of tool IDs (optional)
- `from`: Start date in YYYY-MM-DD format (optional)
- `to`: End date in YYYY-MM-DD format (optional)

### `GET /api/cron/collect`
Triggers data collection (authenticated with CRON_SECRET).

## Data Sources

- **GitHub API**: Stars, forks, watchers
- **npm Registry**: Weekly download counts
- **VS Code Marketplace**: Extension install counts
- **PyPI Stats**: Weekly download counts

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Add Vercel Postgres
5. Deploy

The daily cron job is configured in `vercel.json` to run at midnight UTC.

## License

MIT
