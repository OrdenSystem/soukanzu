# implementer メモリ（横断知識）

このファイルは implementer エージェントが実装で得た落とし穴・規約・依存の注意点を蓄積する場所です。
セッション開始時に必ず読み、実装後に追記してください（追記中心）。

## 環境・実行
- Windows / PowerShell 前提。POSIX 専用構文を避ける。
- backend: FastAPI/Pydantic（`backend/app/`）、frontend: React+Vite（`frontend/src/`）。
- フロント `/api` は Vite が `127.0.0.1:8000`（FastAPI）へプロキシ。

## 実装上の落とし穴
（未記入。SSE/CORS、React Flow 再描画、ELK.js 非同期レイアウト等の知見を追記）

## 依存・バージョン注意
（未記入。ELK.js はまだ未導入。導入時にここへ記録）

## TDD メモ
（未記入）
