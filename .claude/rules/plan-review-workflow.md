# Plan Review Workflow

Plan modeで作成した計画をCodexにレビューしてもらう手順。

## ワークフロー

1. **計画作成**: Plan modeで実装計画を作成し、`plans/<topic>.md`に出力
2. **Codexレビュー**: 必ずCodexにレビューを依頼
3. **フィードバック反映**: 妥当な指摘を計画に反映
4. **ExitPlanMode**: レビュー完了後にPlan modeを終了

## 必須コマンド

```bash
# 計画ファイルをCodexにレビュー依頼（ask-codex skillを使用）
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' - < plans/<topic>.md
```

**命名規約**: 計画ファイルは `plans/<topic>.md` の形式で作成（例: `plans/auth-feature.md`）

## 重要事項

- **レビューをスキップしてExitPlanModeを呼び出すことは禁止**
- Codexからのフィードバックは批判的に評価し、妥当なものだけを採用
- 計画ファイルに「レビュー結果」セクションを追加し、レビュー結果を記載することを推奨
