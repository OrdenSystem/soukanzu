# 意思決定ログ（DECISIONS）

Claude Code が**指示・計画に無い判断/設計選択/実装**を行った場合に追記する。
**追記のみ**。過去エントリは書き換えない（人間が「なぜこうなっているか」を後から追えることを最優先）。

## エントリ形式
```
### YYYY-MM-DD: <判断の要約>
- 理由: なぜそうしたか
- 代替案と却下理由: 検討した他案となぜ採らなかったか
- 影響範囲: 関係するファイル
```

---

### 2026-06-22: 初期セットアップの自律判断（指示書「メイン指示書」に基づく構築）
- 理由: 指示書はセットアップ方針を示すが、実装細部はこちらで決める必要があった。以下を確認のうえ決定。
  - CLI 認証コンテキスト: ユーザー確認により「クラウド CLI は現状なし（Salesforce/Neo4j のみ）」。
    → hook は将来クラウド CLI 追加時に効く「未宣言クラウド CLI の block」と、軽量な context 表示に限定。
  - ECC スキル: ユーザー確認により「ユーザーレベル導入済みを利用」。
    → リポジトリへはコピーせず、CLAUDE.md に採用スキルと理由を明記する方式を採用。
  - git: ユーザー確認により初期化する。
- 代替案と却下理由:
  - hook を gcloud 前提のドリフト検証にする案 → 本プロジェクトは GCP 未使用のため過剰。誤用 block 方式に変更。
  - ECC リポジトリを clone して .claude/skills へコピー → 起動ハードニング方針（読み込み量削減）と
    「ユーザーレベル利用」の回答に反するため却下。
- 影響範囲:
  - `CLAUDE.md`, `.claude/agents/{planner,implementer,verifier}.md`,
    `.claude/agent-memory/*/MEMORY.md`, `.claude/project-context.env`,
    `.claude/hooks/{session-start,pre-tooluse-guard}.ps1`, `.claude/settings.json`,
    `.mcp.json`, `docs/plans/`, `.gitignore`

### 2026-06-22: hook を PowerShell スクリプトで実装
- 理由: 開発環境が Windows / PowerShell 前提（指示書の POSIX 構文禁止方針）。Bash 依存を避け、
  Windows 標準の powershell.exe で確実に動かすため。
- 代替案と却下理由: Bash + POSIX 安全構文 → Windows での可搬性・確実性で PowerShell に劣るため却下。
- 影響範囲: `.claude/hooks/*.ps1`, `.claude/settings.json`

### 2026-06-22: PreToolUse hook の matcher を "Bash|PowerShell" に設定
- 理由: この環境にはコマンド実行系として Bash ツールと PowerShell ツールの両方が存在し、
  どちらからクラウド CLI を叩いてもガードが効くようにするため。
- 代替案と却下理由: "Bash" のみ → PowerShell ツール経由の実行が素通りするため却下。
- 影響範囲: `.claude/settings.json`
