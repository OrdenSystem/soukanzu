# プロジェクトコンテキスト

## 目的
家系相関図（ジェノグラム）の **AI 生成システム**。Salesforce から取得したデータをもとに
家系・続柄を解析し、ジェノグラム記法に沿った相関図を Web 上で生成・描画する。

## 主要技術
- **バックエンド**: Python / FastAPI / Pydantic（AI ログは SSE で配信）
- **フロントエンド**: React 18 / React Flow (`@xyflow/react`) / Vite / TypeScript
- **レイアウト計算**: ELK.js（重心ヒューリスティクス等の多段レイアウトを自前実装、難易度高）
- **データソース**: Salesforce ／ **グラフ DB**: Neo4j ／ **描画**: Canvas・React Flow
- **実行環境**: マルチブラウザ対応・レスポンシブ対応

## 開発環境
- **OS**: Windows 11 ／ **シェル**: PowerShell（POSIX 専用構文 `/dev/null`,`$VAR` 等は使わない）
- 移行元: Cursor → 現在は **Claude Code** で開発

## ディレクトリ
- `backend/` … FastAPI アプリ（`app/`）
- `frontend/` … React + Vite
- `docs/plans/` … 計画書（planner 出力）
- `docs/decisions/DECISIONS.md` … 自律判断ログ（**追記のみ**）
- `.claude/` … エージェント・hook・コンテキスト定義

## CLI 認証コンテキスト（厳守）
このリポジトリの期待コンテキストは **`.claude/project-context.env` を Single Source of Truth** とする。
- 現状クラウド CLI（gcloud / firebase / gh 等）は **未使用**。Salesforce / Neo4j の資格情報は
  `backend/.env`（コミット禁止）で管理し、`project-context.env` には接続先識別子のみを置く。
- 将来クラウド CLI を使う場合は、**必ず `project-context.env` に期待値を定義してから**使う。
- `PreToolUse` hook が、未宣言（期待値未設定）のクラウド CLI 実行を **block** する（他プロジェクトとの混同防止）。
- ドリフト時の復旧コマンドは `project-context.env` のコメントに記載する。
- 一時無効化が必要なときは `.claude/.skip-context-check` を作成（`.gitignore` 済み・commit 禁止）。

## このプロジェクトで使う ECC スキル
ユーザーレベル導入済みから、本スタックに合致するもの**のみ**を選定（無関係なスキルは使わない）。
| スキル | 採用理由 |
| --- | --- |
| `python-patterns` | FastAPI バックエンドの Python イディオム・型ヒント |
| `python-testing` | pytest による TDD・カバレッジ確保 |
| `backend-patterns` | API/サーバ設計・SSE/エラー設計の指針 |
| `api-design` | REST/SSE エンドポイント・エラー/ページング設計 |
| `frontend-patterns` | React / React Flow の状態管理・パフォーマンス |
| `coding-standards` | 命名・不変性・レビュー基準（言語横断の土台） |
| `tdd-workflow` | テストファースト徹底・80% カバレッジ |
| `security-review` | 入力検証・シークレット混入・認証/CORS の点検 |
| `search-first` | ELK.js 等の既存実装/ライブラリ優先調査 |
| `docs` | React Flow / ELK.js / Neo4j の API 仕様確認（Context7） |

## エージェント運用
要件提示 → **planner** → 承認 → **implementer** → **verifier** →（必要なら差し戻し）
- 詳細は `.claude/agents/*` を参照。すべて Opus ベース。
- 各エージェントは `.claude/agent-memory/<name>/MEMORY.md` に横断知識を蓄積する。
- verifier は **クロス検証**（複数観点で独立検証）し、コードは修正せずレビューのみ。

## 自律判断の記録
Claude Code が**指示・計画に無い判断/設計選択/実装**をした場合は、必ず
`docs/decisions/DECISIONS.md` に追記する（**追記のみ**、過去エントリは書き換えない）。

## 起動運用メモ（起動ハードニング）
- ワークスペースのインデックス／言語サーバーが落ち着いてから、**手動で `claude` を起動**する
  （Cursor 等の自動復元と同時起動はレースの原因）。
- 推奨設定: `"terminal.integrated.enablePersistentSessions": false`
- MCP は棚卸し済み。プロジェクトでは `.mcp.json` で必要分のみを有効化（現状なし）。
- `SessionStart` hook は軽量・ノンブロッキング（外部 CLI を叩かない）。実ガードは `PreToolUse` が担う。
