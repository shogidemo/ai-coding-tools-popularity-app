---
name: ask-codex
description: Asks Codex CLI for coding assistance. Use for getting a second opinion, code generation, debugging, or delegating coding tasks.
allowed-tools: Bash(codex:*)
---

# Ask Codex

Executes the local `codex` CLI to get coding assistance.

**Note:** This skill requires the `codex` CLI to be installed and available in your system's PATH.

## レビュー依頼時の必須設定

**重要**: コードレビュー、計画レビュー、設計レビューなどを依頼する際は、**必ず**以下の設定を使用すること。これは例外なく適用される必須ルールである。

- **モデル**: `gpt-5.2`（他のモデルを使用してはならない）
- **推論レベル**: `xhigh`

```bash
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' "レビュー内容"
```

以下のキーワードが含まれる場合は、上記設定を使用すること：
- レビュー / review
- 確認 / check
- 評価 / evaluate
- 検証 / verify / validate
- フィードバック / feedback

## Quick start

```bash
# レビュー依頼（必須設定）
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' "レビュー内容"

# 簡単な質問（モデル指定なし）
codex exec "Your question or task here"
```

## Common options

| Option | Description |
|--------|-------------|
| `-m MODEL` | Specify model (recommended) |
| `-c KEY=VALUE` | Set config options. Value is parsed as TOML. Use multiple `-c` for multiple options |
| `-C DIR` | Set working directory |
| `--full-auto` | Enable automatic execution with workspace-write sandbox |

> For all available options, run `codex exec --help`

### Config options (-c)

値はTOMLとして解釈される。文字列は必ずダブルクォートで囲むこと。

| Key | Description |
|-----|-------------|
| `model="MODEL"` | Specify model (alternative to -m) |
| `model_reasoning_effort="LEVEL"` | Set reasoning effort: low, medium, high, xhigh |
| `hide_agent_reasoning=true\|false` | Show/hide reasoning process |

## Examples

**レビューを依頼（必須設定を使用）:**

```bash
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' "このコードをレビューしてください"
```

**計画ファイルのレビューを依頼:**

```bash
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' - < implementation_plan.md
```

**特定のファイルをレビュー:**

```bash
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' -C /path/to/project "src/main.py をレビューしてください"
```

**簡単な質問:**

```bash
codex exec "How do I implement a binary search in Python?"
```

**Codex に自動で変更を適用させる:**

```bash
codex exec --full-auto "Add error handling to all API endpoints"
```

## Notes

- Codex runs non-interactively with `exec` subcommand
- By default, output goes to stdout and no files are modified without approval
- Use `--full-auto` for automatic execution within sandbox constraints
- The command inherits the current working directory unless `-C` is specified
- Model defaults can be set in `~/.codex/config.toml`
- **レビュー依頼時は必ず `-m gpt-5.2 -c 'model_reasoning_effort="xhigh"'` を指定すること**
