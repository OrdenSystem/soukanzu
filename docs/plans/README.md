# 計画書（plans）

planner エージェントの出力先。1 計画 = 1 ファイル。

- 命名: `<YYYY-MM-DD>-<topic>.md`（例: `2026-06-22-genogram-layout.md`）
- フォーマットは `.claude/agents/planner.md` の「計画書フォーマット」に従う。
- ワークフロー: 要件提示 → planner → **承認** → implementer → verifier →（必要なら差し戻し）。
