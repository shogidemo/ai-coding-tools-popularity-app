# Plan Review Workflow

Plan modeで計画を作成した際のCodexレビューワークフロー。

## ワークフロー

1. **計画作成**: Plan modeで実装計画を作成し、`plans/<topic>.md`に出力
2. **Codexレビュー**: 必ずCodexにレビューを依頼
3. **フィードバック反映**: 妥当な指摘をplanに反映
4. **ExitPlanMode**: レビュー完了後にPlan modeを終了

## 必須コマンド

```bash
# 計画ファイルをCodexにレビュー依頼（ask-codex skillを使用）
codex exec -m gpt-5.2 -c 'model_reasoning_effort="xhigh"' - < plans/<topic>.md
```

**命名規約**: planファイルは `plans/<topic>.md` の形式で作成（例: `plans/auth-feature.md`）

## 重要事項

- **レビューをスキップしてExitPlanModeを呼び出すことは禁止**
- Codexからのフィードバックは批判的に評価し、妥当なものだけを採用
- レビュー結果はplanファイルに「レビュー結果」セクションとして追記推奨
